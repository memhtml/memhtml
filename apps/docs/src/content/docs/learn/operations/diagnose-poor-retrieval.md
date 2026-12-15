---
title: Diagnose poor retrieval
description: Where to look when search returns the wrong thing, nothing errors, and the store looks fine, plus the full error-code table.
---

Three commands cover almost every case:

```bash
memhtml status           # HEAD, dirty paths, counts by type, edges, index freshness, embedder state
memhtml index status     # the watermark, the vector space, per-table row counts
memhtml doctor
```

## The four symptoms, and what each one means

`indexFresh: false` calls for `memhtml index update --embed`; after a rebuild that died partway, `update` refuses with `ERR_INDEX_STALE`, and `memhtml index rebuild` is the recovery. "Fresh" means the commit the index describes is HEAD (`apps/cli/src/operations.ts::statusReport`). A stale index returns old answers, and it can miss a record committed since it was last updated. `memhtml write` updates the index in the same call, but a session commit never does, and neither does a commit you make by hand, so after one the index is stale until `index update` runs. `memhtml head search` reads the committed tree directly and finds the new record at once, which is a quick way to tell a stale index from a missing record.

`embedderUp: false` means one of two things: the stored vectors came from a different embedding model than the configured one, or the index holds no vectors at all (`apps/cli/src/operations.ts::statusReport`). The field is read off the stored watermark rather than by calling Bedrock, so it never fails for a reason unrelated to the corpus. On a store run with `MEMHTML_EMBED=off` that holds no vectors, `false` is the expected reading and nothing needs fixing. Otherwise compare `embedModel` against `configuredEmbedModel` on `memhtml index status`. If they differ, the fix is in [rebuild the index](/learn/operations/rebuild-the-index/). If they agree and `embeddings` is 0, run `memhtml index rebuild --embed`.

`degraded: true` on a search response means the vector arm did not fire. Search still works: it ranks without vector similarity. When the index answered the search, as it always does for `memhtml search`, the `vectorCoverage` field beside it says which of two things happened. A low value, under `MEMHTML_VECTOR_COVERAGE_FLOOR` (default `0.95`), means only that share of the index's chunks carry a vector and search dropped the arm on purpose: a sparse vector plane is worse than none, because the few embedded files collect a vector rank on top of their recency rank and outrank every exact match. That was the shape of a production incident where an `index rebuild --no-embed` followed by incremental updates left 2 percent of chunks embedded, all on the newest files, and every query returned the newest files; the arm fired then, so nothing said `degraded`. Run `memhtml index embed` to backfill the missing vectors, or `memhtml index rebuild --embed`. A high value with `degraded: true` means the query embedder returned nothing: check `MEMHTML_AWS_REGION` and the Bedrock credential. If `MEMHTML_EMBED=off` is set, that is your answer and someone chose it.

`memhtml doctor` reports the same ratio as `vectorCoverage` and flips `healthy` to false under `vectorCoverageLow`, naming the remedy in `vectorCoverageRemedy`. The finding applies only when the vector plane is in use, meaning a vector in the configured space exists or an embedder is configured. A store run with `MEMHTML_EMBED=off` and no vectors is the deliberate lexical-only configuration and stays healthy.

Quality feels wrong while nothing errors, so run `memhtml eval discriminate`. That command is the discrimination gate: it checks that each probe query ranks its target fact above deliberately wrong versions of the same fact. It runs on a corpus it generates itself and reads nothing from your store, so a `fake` failure points at the ranking code, while a pass leaves your corpus, your index, and the live embedder as the places to look; it cannot say whether your corpus holds the answer. See [check the discrimination gate](/learn/operations/check-the-discrimination-gate/).

## A query never causes a driver error

Query text goes through `sanitizeFtsQuery` before it reaches `MATCH` (`packages/index/src/fts-query.ts::sanitizeFtsQuery`, `packages/index/src/fts-query.ts::ftsQueryForms`), because several forms common in prose are hard driver errors in SQLite's full-text search rather than empty results:

- an apostrophe, as in `don't`;
- a `type:name` entity reference such as `service:checkout-api`, which is exactly the form a hit's `entities` publishes;
- a leading hyphen, which the full-text search engine reads as negation.

A query that fails with a driver error means something bypassed the sanitizer. Report that as a bug, and leave your own side unsanitized.

## A long query finds less than a short one

It should not. The lexical arm tries the query's words as all-required first and, when no memory in scope holds every word, as any-of ranked by bm25 (`packages/index/src/fts-query.ts::FtsQueryForms`, `packages/index/src/retrieval.ts::makeRetrieval::fuse`). A sentence with one proper noun in it finds that noun's memory even when the rest of the sentence appears nowhere in the corpus. The lexical index holds a memory's title, gist, and body and nothing else. If a long query still misses, the words it shares with the memory are in none of the three. Confirm with `memhtml search "<the one word you are sure of>"`. To demand adjacency rather than any-of, quote the span: the lexical arm then matches `"drain the vip"` only where those three words stand together in that order.

## The tree is dirty

`memhtml index update` reads the dirty tree as well as the commits since its watermark (`packages/index/src/indexer.ts::makeIndexer::update`), so run it after a hand edit and the edit is searchable before you commit it. A search does not update the index itself. `memhtml curate run` and every session read the committed tree at their base and never see an uncommitted edit, so curation never runs against a state only you can see.

## Empty results with a cause outside the ranker

Before you suspect the ranker, read these fields off the search envelope:

- `scopeEmpty: true` means a scope was named, it narrowed the query, and nothing survived. Look for a typo in a `--workspace` or an `--entity` value. The field is never true for an unscoped empty result. Read `archivedMatches` beside it. A non-zero count means the scope still resolves to memories in `archive/`, and `archived[].supersededBy` names what replaced each one that was superseded. Retry with `--include-archived` or read the superseding path rather than concluding the record was never written.
- `entityScope` echoes the `--entity` value back, or `null` when the search named none, so you can attribute an empty result. An `--entity` scope that matches nothing returns no hits and says so, and it never widens on its own.
- `hits: []` on an unscoped `memhtml search` means the index holds no active memory other than tasks. The recency arm ranks by date and not by the query, so a word the corpus does not hold still returns hits, and the test of a miss is whether the memory you expected is among them. Try `--include-archived`: an eviction moves the file into `archive/` rather than deleting it, so an archived memory still exists and search excludes it by default.

Also remember that search excludes `task` memories by default. Use `memhtml task list` for the task working set, which is a direct indexed scan with blockers rather than ranked retrieval.

## Error codes

```
ERR_UNKNOWN_COMMAND  ERR_MISSING_ARGUMENT  ERR_INVALID_FLAG           ERR_UNEXPECTED_ARGUMENT
ERR_REPO_REQUIRED    ERR_PATH_NOT_FOUND    ERR_INVALID_MEMORY         ERR_DUPLICATE_CONTENT
ERR_WRITE_CONFLICT   ERR_DIRTY_TREE        ERR_INDEX_STALE            ERR_EMBED_MODEL_MISMATCH
ERR_MODEL_UNAVAILABLE ERR_STORAGE          ERR_GIT                    ERR_DISCRIMINATION_FAILED
ERR_UNKNOWN          ERR_REBUILD_NO_EMBED_REFUSED
ERR_UNKNOWN_HOST     ERR_UNKNOWN_HOOK_EVENT ERR_INTEGRATION_MODIFIED  ERR_HEAD_SERVER_RUNNING
ERR_SESSION_BOUND    ERR_V1_DOOR_CLOSED    ERR_STORE_CONFIG
```

Twenty-five codes (`apps/cli/src/envelope.ts::ERROR_CODES`), append-only by the project's rule: a shipped code keeps its meaning for good and is never removed.

`ERR_REPO_REQUIRED` is the exit-2 refusal `MEMHTML_REFUSE_ENV_ROOT` produces for a call that opens a repo without `--repo`; see [configure the environment](/learn/operations/configure-the-environment/#memhtml_refuse_env_root-closes-the-environment-door).

`ERR_UNEXPECTED_ARGUMENT` (`apps/cli/src/envelope.ts::ERROR_CODES`) is a positional past what the command declares, and it carries its own code rather than reusing a neighbor's because it is a different mistake from either. It is not `ERR_INVALID_FLAG`, since the offending token is not a flag; and it is not `ERR_MISSING_ARGUMENT`, since the argument is surplus rather than absent, so the fix is dropping a word rather than adding one. `memhtml read` takes one path, so `memhtml read a.html b.html` is refused with this code at exit 2 and reads neither file; without the code the call would say nothing at all about the second.

`ERR_REBUILD_NO_EMBED_REFUSED` declines a `memhtml index rebuild` that cannot write vectors over a store that already carries them: `--no-embed`, or any rebuild under `MEMHTML_EMBED=off`. A store with vectors was embedded on purpose, and such a rebuild would leave every new or changed chunk without one; the count is in the prose and in a WARN on stderr. Add `--force` to run it anyway, or run `memhtml index rebuild --embed` with an embedder configured. [Rebuild the index](/learn/operations/rebuild-the-index/) has the reasoning.

Branch on `code` and never on the `error` prose, which changes freely as the wording improves. Most failures carry `suggestions`, and most of those are commands you can run (`apps/cli/src/errors.ts::SUGGESTIONS`). The sample below is shortened, and the real list opens with a `memhtml resolve` suggestion ahead of these two:

```json
{
  "apiVersion": "1",
  "error": "no memory at areas/inbox/nope.html",
  "code": "ERR_PATH_NOT_FOUND",
  "suggestions": [
    "memhtml search <what you were looking for>",
    "memhtml list"
  ]
}
```

The suite builds every `SUGGESTIONS` entry for a sample failure and checks each `memhtml …` suggestion it returns against the command table (`apps/cli/tests/cli.test.ts`), which catches a renamed command that one of those suggestions still names. A typo close to a command name gets a candidate back rather than a dead end:

```json
{
  "apiVersion": "1",
  "error": "unknown command: serch x",
  "code": "ERR_UNKNOWN_COMMAND",
  "suggestions": ["search"]
}
```

That one exits 2, which marks a usage error you fix by changing the call. `ERR_PATH_NOT_FOUND` exits 1, which marks a runtime failure you fix by changing the repo or the environment.

For an AI agent that distinction is the whole triage. Exit 2 means re-read `memhtml manifest` and re-issue a corrected call. Exit 1 means the call was well formed and failed at run time. Read `code` and `suggestions`: most such failures repeat until the repo or the environment changes, and a suggestion says so when a plain retry is enough.
