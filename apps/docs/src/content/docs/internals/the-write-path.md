---
title: The write path
description: How ordering does the duplicate detection, why a batch is one commit and one index pass, and why the conflict assist only reports.
---

This chapter covers the v1 doors, which commit straight to the store and reindex in the same call. The ones that create a record are `memhtml write`, `apply`, `correct`, and `task add`, and the MCP tools `memory_write`, `memory_write_batch`, and `memory_correct`; `archive`, `link`, and `task status` edit existing records the same way. The commit comes first, so an index pass that fails after it leaves the commit in place. When the process running a record-creating door has `MEMHTML_SESSION` set (for an MCP tool, the server's process), the store's default `v1Doors` mode, `closed-in-session`, makes the door refuse with `ERR_SESSION_BOUND`, and the edits stay open. A record then goes in through a session instead, with its own validation, a write bar, and a compare-and-swap on the ref, which [Sessions and the commit path](/internals/sessions-and-the-commit-path/) covers.

## 1. Singular write

`writeMemory` (`packages/store/src/store.ts::makeStore::writeMemory`) does seven things in order. It refuses an unusable explicit path when the caller asked for strict placement, renders the memory and checks the result, hashes the article text, asks whether that content already exists, claims a free path, writes the file, then stages and commits it.

Asking the duplicate question before writing means a duplicate leaves the tree byte-identical, with nothing for the next `git status` to report. Writing first and checking afterwards would need a rollback, and rolling back a git operation introduces a second way to fail.

## 2. Two independent checks refuse a duplicate

The write path calls an injected `dedupeLookup` (`packages/store/src/store.ts::StoreHooks::dedupeLookup`, wired to `activePathForHash` at `packages/index/src/traces-persist.ts::makeIndexRecorder::activePathForHash`). On a hit it returns the existing path with `deduped: true`, and it creates no file and no commit.

A partial unique index in the database refuses the duplicate independently:

```sql
… ON files (content_hash) WHERE archived = 0 AND memory_type <> 'task'
```

(`packages/index/migrations/0008_tasks.sql`). The lookup carries the same `task` exclusion the index does, so the question and the answer agree because they share one predicate and not because two authors remembered to keep them aligned.

Duplicate detection skips tasks in both directions (`packages/store/src/store.ts::DEDUPE_EXEMPT_TYPE`, `packages/store/src/store.ts::dedupable`). Two open tasks with identical bodies are two real work items. A memory whose article matches a task's must not be folded onto that task either, or the caller gets a task's path handed back as the home of its fact. One predicate covers both directions, which keeps a `memoryType !== "task"` test out of both the batch's dedupe reads and its hash-map write.

## 3. Batch write is one commit and one index pass

`writeMemories` (`packages/store/src/store.ts::makeStore::writeMemories`, surfaced as `batchWrite` at `apps/cli/src/operations.ts::batchWrite`) exists as a primitive rather than as a loop in the caller for one reason: N singular writes are N commits, and because each write runs its own index pass after its commit, they are also N index passes.

The reindex takes the whole COMMIT and never a list of paths the caller happens to know about (`apps/cli/src/operations.ts::reindex`). Two properties of the index rest on that. **A rename is only expressible as a diff:** every correction and every archive moves a file within one commit, and `update()` reads `diff --name-status -M`, sees the `R`, and re-points the row, which keeps the embedding. Indexing the destination alone would leave the source row live, so the archived memory stays in `memhtml list`, `files` carries a row the tree does not have, and the chunk rows the move exists to preserve end up duplicated under two paths. **And the watermark is what makes freshness answerable:** only `update()` and a rebuild record `index_state.head_sha`; until one records the new commit, `memhtml status` reports `indexFresh: false`.

The cost is one `git diff` over one commit, which is what the watermark exists to bound. The reindex is gated on a file having actually been written, because moving the watermark for a commit that never happened is the bug that guard prevents. On the very first write there is no watermark row at all and `update()` falls through to a full rebuild, which is correct and cheap on a corpus holding one file.

## 4. A batch validates everything before it writes anything

Figure 1 draws the fold and its exits. An atomic abort, a batch left with nothing to write, and a commit all end in the same envelope: one result per operation, in the order the caller supplied them. A failed phase 2 (a write, the stage, or the commit) ends in an error instead, and on `memory_write_batch` an atomic abort is a tool error naming the failing operation.

```d2 pad=20 src="_figures/batch-two-phase.d2" title="N ops in input order enter phase one, which validates every op and writes nothing. An invalid op routes to an abort where the failing op reports its error and every other op is skipped. All-valid routes to phase two, which writes, stages and makes one commit. Phase two has two exits: a failed write, stage or commit routes to undo and fail, and a successful commit routes to one index pass. The abort and the index pass converge on a single per-op result list, still in input order."
```

**Figure 1: two phases, two ways to fail, one result list.** Phase 1 writes nothing, so an atomic abort has no file to undo. The undo exit runs `git reset -- <paths>` because `git rm --cached` exits 128 as soon as one listed path was never staged, and that is exactly the state a partly-failed `git.add` leaves behind. The single index pass on the success exit is why the batch primitive exists at all.

Phase 1 validates every operation and writes nothing (`packages/store/src/store.ts::makeStore::writeMemories`), so an atomic abort has nothing to roll back. A batch is atomic unless the caller passes `--continue-on-error` or `continue_on_error`. On an abort the failing operation reports its own `code` and `error`, and every other operation reports `skipped: true`, including the ones that already validated (`packages/store/src/store.ts::makeStore::writeMemories`), while `memhtml apply` still exits 0. Reporting a validated-but-unwritten operation as `ok` with a path would hand the caller a path with no file behind it.

Phase 2 writes, stages, and commits once. A failure there triggers `restore` (`packages/store/src/store.ts::makeStore::restore`), which clears every path the phase touched from staging with `git reset -- <paths>`, because `git rm --cached` exits 128 on a path that was never staged, and then puts back each file's earlier bytes or removes the file the phase created. A tree that was clean before the batch is then clean again in `git status`. A `restore` that cannot finish is logged rather than raised, so the batch fails with the error of the step that failed (`packages/store/src/store.ts::makeStore::compensated`).

Three more choices inside the fold each prevent a specific loss:

- The batch's duplicate oracle consults itself first and the store second (`packages/store/src/store.ts::makeStore::validateOp`), because the store's lookup reads the index and the index does not yet know about anything this batch wrote.
- A `claimed` set does the same job for path collisions (`packages/store/src/store.ts::makeStore::freePathFor`). Without it, two operations sharing a title would both be handed the unsuffixed path, and the second write would silently overwrite the first.
- One instant is read for the whole batch (`packages/store/src/store.ts::makeStore::writeMemories`). Otherwise two episodic operations written either side of midnight would get different date prefixes, and the timestamps inside one indivisible operation would disagree about when it happened.

## 5. The conflict assist only reports

With `detect_conflicts` on (`--detect-conflicts` on `memhtml apply`), each operation's claim is reduced to a frame key by `frameKeyOf` (`packages/domain/src/frame.ts::frameKeyOf`). A frame key is the claim's subject and relation up to its last lowercase `of`, `is`, `in`, `to`, `by`, or `as`, lowercased with its whitespace collapsed, so two claims that put different values into the same slot land on the same key. A claim with no such word, a frame shorter than three words, or a value longer than six words gets no key and matches nothing. Each key is matched against active non-task memories plus the batch's own earlier operations, and a match surfaces as a per-operation `conflict` naming the other claim and where it lives (`apps/cli/src/operations.ts::FrameConflict`).

The write itself lands unchanged, and the caller resolves the match. A memory recording that a runbook step changed necessarily contradicts the memory stating the old step, and the pair is what tells a later reader that the step moved, so a resolver that picked the newer one would destroy what that reader needs. The caller keeps both, calls `memory_correct` on the match, or skips. That is a settled decision rather than a first-version limitation.

The assist therefore carries three limits:

- The assist cannot block a write. `detectFrameConflicts` returns `Effect<…, never>` and turns a lookup failure into an empty map with a logged warning, matching how `bumpAccess` and `recordLink` behave, so a failed lookup degrades the report and never the commit. A missing index database is created, and one that cannot be opened fails the whole call before anything is written.
- The degradation is partial rather than total. Only the store half of the comparison needs the database, so the batch keeps checking its own operations against each other when the query fails.
- There is one query per batch rather than one per operation. `activeFramesFor` takes an array so that a caller cannot loop over it (`packages/index/src/traces-persist.ts::makeIndexRecorder::activeFramesFor`), which puts the cost-per-write lesson into the function signature.

### 5.1. Two deliberate asymmetries

A match against the store outranks a match against an earlier operation in the same batch. A stored memory is a fact already in the corpus, the earlier operation is one this call is about to create, and `memory_correct` needs a path that already exists.

Only the later operation reports the conflict. Telling the caller that operation 3 matches operation 1 is actionable with operation 3 in hand. Reporting it on operation 1 as well would name a conflict with something that did not exist when operation 1 was written, and would turn one finding into two. The map records the first claimant of a slot, so a chain of restatements all point at the claim that has to be reconciled rather than each pointing one step back.

### 5.2. Where the assist stops

The `article_html` path reports nothing, and both the tool description and the guide say so. On that path `claim` is `""`, because the `<mark>` inside the caller's markup is the claim and the parser extracts it on the first index pass, so `frameKeyOf` has nothing to work with. Deriving a claim at the operations layer would mean parsing every operation's article before the store renders it: a second parse of the same bytes, and a second place the gist rule could drift away from the parser.

`summary` counts no conflicts. Its four counts (`written`, `deduped`, `failed`, `skipped`) partition the operations exactly and sum to `total`, and a conflict is not an outcome, since the operation wrote. A later release can add a field. It cannot add a fifth count that a client could not reconcile with the other four.

### 5.3. The near-duplicate assist is the vector sibling

The frame rule deliberately refuses to match a rewording: a fact whose subject or relation is put in different words shares no frame key, and the content-hash dedupe refuses it too, because the bytes differ. `detect_near_duplicates` (`--detect-near-duplicates` on `memhtml apply`) closes that gap (`apps/cli/src/operations.ts::detectNearDuplicates`). The incoming operation has no stored embedding at write time, so the assist embeds the batch itself in one call through the same document-space port the indexer fills `embeddings` with, never `embedQuery`, because the model embeds documents and queries into different regions of the space and this comparison is document against document. The recorder then ranks those vectors against every active first-chunk embedding in one corpus read (`packages/index/src/traces-persist.ts::makeIndexRecorder::activeNearestFor`), and anything at or above `NEAR_DUPLICATE_THRESHOLD` (0.92, `packages/domain/src/merge.ts::NEAR_DUPLICATE_THRESHOLD`) surfaces in a per-operation `near_duplicates` list whose entries carry the other claim, the measured `similarity`, and one of `path` or `batch_index`. It keeps the conflict field's split, its rule that a later operation reports on an earlier one, and its propose-only contract, but a store match does not displace a match against an earlier operation: the two merge, best similarity first. The score is geometry, and geometry is weak on polarity, since a claim and its negation also sit above 0.92, which is why the assist reports and never folds.

Its degradation differs from the frame assist's in one deliberate way: it is total, and it is reported. On a batch with a claim to check, a missing document embedder (`MEMHTML_EMBED=off`), a failed embed call, and a failed corpus read each produce `near_duplicates_degraded: true` on the batch result with every finding null, including the intra-batch half the vectors in hand could still answer, because the flag is published as "null means unchecked", and a half-checked batch under it would make that statement false exactly where a caller most needs to trust it. Tasks and arcs are excluded from the lookup (`apps/cli/src/operations.ts::NEAR_DUPLICATE_EXCLUDED_TYPES`): an open to-do phrased as a claim is working state, and a synthesis is not a near-duplicate of its members.

## 6. Correction and archive

Correction (`packages/store/src/store.ts::makeStore::correctMemory`) reads the target first, or the tree gains a superseding file with nothing to supersede. Its `memhtml-supersedes` points at the target's archive path, where the file lives only after this commit lands. Pointing at the pre-archive path would create a dangling href in the same commit that made it dangle. Both files land in one commit.

Archive (`packages/store/src/store.ts::makeStore::archiveMemory`) is a `git mv` plus the metadata stamps. `stageArchive` (`packages/store/src/store.ts::makeStore::stageArchive`) creates the destination's parent directory first, because `git mv` refuses a destination whose parent does not exist and the year partition is new every January.

## 7. The writer records provenance in both planes

The writer stamps `memhtml-session`, `memhtml-prompt`, and `memhtml-turn` into the head of each file a call with session provenance writes, and attaches `Memhtml-Session` and `Memhtml-Prompt` commit trailers (`packages/store/src/plumbing.ts::provenanceTrailers`), which a batch takes from its first operation that carries provenance. The operations layer records a `memory_session_links` row carrying its `link_kind`, which is `wrote`, `read`, or `corrected` (`apps/cli/src/operations.ts::recordLink`, `packages/index/src/traces-persist.ts::LINK_KINDS`, `apps/cli/src/operations.ts::readMemory`, `apps/cli/src/operations.ts::batchWrite`), and a batch records its rows under the call's own session (`--session-id` or the tool's `session_id`), never under an operation's; `LINK_KINDS` also admits `reinforced`, which no door records today.

The file-borne copy of a write or a correction survives an index rebuild. A `read` link stamps nothing into the file and exists only as the row, and nothing rebuilds a lost row from the files. The row makes the same link queryable in both directions.
