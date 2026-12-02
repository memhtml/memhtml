---
title: The trace indexer
description: A read-only index over session transcripts that stores pointers and capped prompt heads rather than transcripts, with a table-name firewall keeping it out of retrieval.
---

## 1. The store never holds a whole transcript

The trace tables are a read-only index over the agent runtime's transcript directory. They live in `index.db` under `.memhtml`, which the `.gitignore` that `memhtml init` writes keeps out of git, and what they hold includes pointers, capped prompt heads, and the session title, never a whole transcript. The scan only reads that directory, and it keeps its watermarks in `index.db`. The root of that directory is a parameter rather than a constant, so the scan can be driven against a fixture tree in tests (`packages/traces/src/scan.ts::scanTraceRoot`).

## 2. The watermark is size, mtime, and a byte offset

A watermark records how far the scanner has already read, and here it is three values per file, the size, the mtime, and the byte offset, kept in the `trace_watermarks` table (`packages/traces/src/watermark.ts::watermarkPlan`). The scanner skips a file whose size and mtime both match, without opening it. When the file has grown and its mtime has not moved backward, it reads the tail from the stored byte offset. A shrink, a backward mtime, an offset past the current size, or the same size with a newer mtime all rescan from 0, because a rewrite makes the stored offset meaningless.

## 3. Streaming parse

`packages/traces/src/parse.ts::foldStream` splits lines on the raw buffer instead of handing the stream to `readline`, and the byte count is the reason. `readline` strips the line terminator without saying whether the final line had one. A scan racing a live append would then count the partial tail as consumed, the watermark would advance past it, and the completed record would be read next time with its head missing.

Splitting on the buffer means an unterminated trailing line is neither folded into a record nor counted as consumed, so the first tail after its terminator lands reads it whole. Peak memory is one chunk plus one line, whatever the file's size.

`parseSessionFile` never fails with an error. A malformed line and binary garbage degrade to the `droppedLines` counter, and an unterminated final line is left for a later read. A missing file, a permission rejection, or a transient IO error is logged as a warning and returns an empty result flagged `readFailed` (`packages/traces/src/parse.ts::parseSessionFile`), and the scan then leaves that file's stored watermark untouched, or stores none for a file it has never read, so the next run retries it (`packages/traces/src/scan.ts::scanTraceRoot`).

## 4. A type allowlist applied before any other field access

`packages/traces/src/extract.ts::READ_RECORD_TYPES` and `packages/traces/src/extract.ts::SKIP_RECORD_TYPES` name the record types the extractor reads and the ones it skips. Seven types are read. Six are counted and skipped, and two of those six carry no envelope and no `sessionId` at all, so reaching for `record.cwd` on one would read a field that does not exist on a record that is not about a session. A read-type record with no session key is counted in `droppedNoSession` rather than reported as malformed input.

A type in neither list increments `unknownTypeLines`. It is the counter meant to be watched when a new runtime release lands, and it lives on the extract (`packages/traces/src/extract.ts::ParseCounters`), where a caller of `@memhtml/traces` sees it: the `memhtml trace index` report and its log line do not carry it. Each non-blank line the scan consumes counts in exactly one of `parsedLines` and `droppedLines`, and `droppedNoSession`, `skippedTypeLines`, and `unknownTypeLines` count subsets of `parsedLines`.

Timestamps are canonicalized to ISO-8601 UTC (`packages/traces/src/extract.ts::toIsoUtc`) because `traces.started_at` is a `TEXT` column under an index, so ordering is lexicographic. An offset timestamp would sort as later than a `Z` instant hours after it.

## 5. Merging a tail belongs to the package that produced it

A tail's extract describes the appended slice rather than the session, so the code that merges it into the stored row lives in `@memhtml/traces` (`packages/traces/src/scan.ts::mergeTailExtract`). Identity fields take the older side, current-state fields take the newer, `startedAt` and `endedAt` take the minimum and maximum, and `turnCount` sums. `promptCount` is derived from the merged set rather than summed, because a prompt straddling the boundary appears in both extracts.

Tail ordinals are renumbered from the end of the stored list (`packages/traces/src/scan.ts::mergePrompts`). Otherwise every tail would start again at ordinal 0 and the ordinal would stop describing an order. A rescan of a session's main transcript replaces its `trace_prompts` rows outright.

`text_head` caps at 200 UTF-16 code units and `first_prompt` at 500 (`packages/traces/src/extract.ts::TEXT_HEAD_LIMIT`, `packages/traces/src/extract.ts::FIRST_PROMPT_LIMIT`), because this is an index and not a copy. `ai_title` carries no cap.

## 6. A test greps the assembled statements for the trace table names

Nothing in the retrieval SQL assembler names `traces` or `trace_prompts`. A test asserts that by grepping the fused statement with and without the vector and state arms under four scope shapes, default and scoped alike, since a firewall that holds for one form and leaks in the other is no firewall at all. The same test file greps each arm's template and both snippet forms (`packages/index/tests/retrieval-sql.test.ts`). The all-terms probe (`packages/index/src/retrieval-sql.ts::buildFtsProbeSql`) is the one assembled statement no test greps.

## 7. What the plane is for, and who consumes it

Three tables of the plane answer three questions that sound like one.

`traces` answers what a session was. One row per session, keyed on `session_id` (`packages/index/migrations/0005_traces.sql`), carrying the cwd-derived `slug`, `cwd`, `git_branch`, `entrypoint`, `model`, `version`, `started_at` and `ended_at`, the prompt, turn, and agent counts, `first_prompt`, an `ai_title`, `indexed_at`, and the `file_path`, `file_size`, and `file_mtime` that point at a transcript on disk. `search_text` is `first_prompt` and `ai_title` joined by a newline, with an empty one left out, under a full-text index, single-column for the same reason `files.fts_text` is.

`trace_prompts` answers what was asked, and in what order. One row per distinct `prompt_id` with a `text_head` the extractor caps at 200 UTF-16 code units, and an `ordinal` that counts from 0 within one session and is comparable only there.

`memory_session_links` answers which memory came from which session, and how. Its `link_kind` is CHECK-constrained to `wrote`, `read`, `corrected`, or `reinforced`. Three properties of the table are easy to misread:

- The store's injected recorder writes the row when a `write`, `apply`, `correct`, `task add` or `read` given a session id touches the memory, and the trace scanner never writes it. A `write`, an `apply` and a `task add` record `wrote`, a `correct` records `corrected`, a `read` records `read`, and no command records `reinforced` today. The provenance is recorded by the act that created it.
- A write also stamps its session id into the file as a `memhtml-session` meta, and a prompt id and turn uuid given with it as `memhtml-prompt` and `memhtml-turn` metas, but nothing rebuilds this table from them, and a `read` link exists only here. `memhtml index rebuild` leaves the rows alone, and deleting `index.db` loses them. This table exists to make the link queryable in both directions.
- There is no foreign key to `traces`, on purpose. A memory can be written in a session whose transcript has not been scanned yet, and refusing the link would discard provenance the file already carries.

### 7.1. Consumers, and the shape of each

`memhtml trace index`, run hourly by cron, is the producer. `memhtml trace search` and `memhtml trace links` are the read surfaces, mirrored over MCP as `trace_search` and `trace_links` (`apps/mcp/src/tools.ts::TraceSearch`, `apps/mcp/src/tools.ts::TraceLinks`).

Because of the firewall those are a separate query surface rather than a fifth arm of the index's four-arm fusion. A trace row does not enter rank fusion at either search door: the index's retrieval SQL names no trace table, which a test pins, and the head server ranks memory records only, so searching memories and searching sessions stay two distinct requests.

## 8. The consumer that motivates the plane

An agent distilling sessions into memories is the consumer. Anything an agent learned mid-session and didn't explicitly write down is otherwise lost, because the transcripts hold it and the corpus doesn't. Until 0.16 the sleep pipeline's consolidator ran that distillation with a sandboxed agent. 0.16 removed it, and no memhtml command distills transcripts: `memhtml curate run` and `memhtml curate collapse` work over the records already in the corpus (`packages/curator/src/tools.ts::CuratorTools`). An agent that does it reads the plane described above and writes what it keeps through a [session](/internals/sessions-and-the-commit-path/).

Joining `traces` to `memory_session_links` on `session_id` produces the manifest, though no memhtml command runs that join: `memhtml trace links` returns the link rows alone, and `memhtml trace search` returns session rows. With it that agent's first move is reading the sessions that touch the memories in question, rather than reading everything. The manifest carries paths, date ranges, and session ids, tied to the memory files they relate to.
