# RUNBOOK — operating `memhtml`

Environment, daily operation, the concurrency rules, and recovery.

Every command logs to stderr, and every command but three writes exactly ONE JSON envelope to stdout: `memhtml help` on a terminal writes Markdown, `memhtml serve mcp` gives stdout to the MCP server until the server exits and then exits 0 whatever the server's exit code, and `memhtml hook` writes the host's own protocol and exits 0 on a runtime failure. So every line below except the `memhtml serve mcp` ones is safe to pipe into `jq` and safe to run from cron. Exit 0 success, 2 usage, 1 runtime (`apps/cli/src/envelope.ts::EXIT_OK`, `apps/cli/src/envelope.ts::EXIT_USAGE`, `apps/cli/src/envelope.ts::EXIT_RUNTIME`). `memhtml manifest` is the authoritative command surface and answers on a machine with no repo, no database, and no credentials.

One thing a cron line needs from that contract: there is no `--json` flag to pass. Only `memhtml help` reads one, and with no terminal it answers with the typed envelope anyway.

---

## 1. Environment

| Variable                        | Default                | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MEMHTML_ROOT`                  | `~/memhtml`            | The memory repo. A leading `~` is expanded — this value arrives from a shell profile, an MCP client config, and a cron line, and only the shell expands tildes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `MEMHTML_REFUSE_ENV_ROOT`       | —                      | Set to any value but `0`, `false`, `no`, or `off` (absent or blank is off; case-insensitive) makes `memhtml` take its repo from `--repo` alone: `MEMHTML_ROOT` and the `~/memhtml` default stop being doors, and a call that opens a repo without `--repo` is refused with `ERR_REPO_REQUIRED` at exit 2 before anything is opened. For CI, for a suite calling the CLI in-process, and for an agent runtime that exports `MEMHTML_ROOT` to every subprocess. `manifest`, `help`, `agents-doc`, and `eval discriminate` never open a repo and are unaffected. Read by `memhtml` only: `memhtml-mcp` takes its root from `MEMHTML_ROOT`, which `memhtml serve mcp --repo` sets for the child explicitly.                                                                     |
| `MEMHTML_TRACE_ROOT`            | `~/.claude`            | Where `memhtml trace index` reads transcripts. Read-only; never written.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `MEMHTML_AWS_REGION`            | `us-east-1`            | Bedrock region for embeddings and for write-time entity extraction. The curator's `bedrock:<modelId>` model reads `AWS_REGION` instead.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `AWS_BEARER_TOKEN_BEDROCK`      | —                      | Read by the AWS SDK itself. Absent means the default credential chain; retrieval degrades to the lexical floor rather than failing.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `MEMHTML_LLM_BASE_URL`          | —                      | An OpenAI- and Anthropic-compatible LLM proxy's origin, e.g. `http://127.0.0.1:4000` for a local LLM gateway. Set, the entity extractor (`/v1/responses`), embeddings (`/v1/embeddings`), and the curator's `proxy:` model leave through it instead of going to Bedrock directly, and no AWS credential is consulted on that path; a curator `bedrock:<modelId>` model still goes direct. A set-but-malformed value fails at startup naming the variable.                                                                                                                                                                                                                                                                                                                   |
| `MEMHTML_LLM_API_KEY`           | —                      | A bearer token for that proxy (`Authorization: Bearer <key>`). Read only when `MEMHTML_LLM_BASE_URL` is set; absent means the proxy takes no credential.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `MEMHTML_LLM_MODEL_PREFIX`      | `bedrock/`             | The prefix in front of every Bedrock model id a proxied request carries unless the map names it: `bedrock/global.anthropic.claude-opus-5`, the LiteLLM convention, which a LiteLLM proxy routes with one `bedrock/*` entry. Set it to `none` for a proxy that takes bare Bedrock ids. Read only when `MEMHTML_LLM_BASE_URL` is set.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `MEMHTML_LLM_MODEL_MAP`         | —                      | `from=to` pairs, comma-separated, naming single models to the proxy by exact id when the prefix rule does not fit (`cohere.embed-v4:0=cohere-embed-v4`). A mapped id is sent verbatim, without the prefix. A proxy that does not know a name answers `model_not_found`, which the failure reason carries.                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `MEMHTML_OPENAI_PROMPT_CACHE`   | `off`                  | How the OpenAI-lane requests, on either path, ask Bedrock to treat prompt caching. `off` sends `prompt_cache_options: {mode: "explicit"}` with no breakpoints, which Bedrock documents as no prompt caching and no cache-write charge; `implicit` sends no caching field and leaves the endpoint's default in place. Off by default: Bedrock's implicit mode for GPT-5.6 writes the whole prompt to the cache at 1.25x the input rate on every call that clears the 1,024-token minimum, and the entity-extraction prompts share no prefix long enough to ever be read back. Set `implicit` for an OpenAI-compatible endpoint that rejects the Bedrock-only field. Read on the direct path and the proxy path alike; any other value fails at startup naming this variable. |
| `MEMHTML_EMBED`                 | `on`                   | `off` leaves the embedder unbound. Distinct from a missing credential: a missing credential degrades each search that tries its query embed, `off` degrades every search without trying the embedder.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `MEMHTML_VECTOR_COVERAGE_FLOOR` | `0.95`                 | The share of indexed chunks that must carry a vector in the configured space before the vector arm is trusted. Below it `search` and `recall` drop the vector arm and report `degraded: true` with `vectorCoverage`, `doctor` reports `vectorCoverageLow` and `healthy: false`. A sparse plane ranks the few embedded files above every exact match (issue #141), so it is treated as absent rather than run. Remedy: `memhtml index embed`, or `memhtml index rebuild --embed`.                                                                                                                                                                                                                                                                                            |
| `MEMHTML_LLM`                   | `on`                   | `off` leaves the write-time entity extractor unbound, so a batch writes exactly what it was given and every write still succeeds. It does not turn off the embedder (`MEMHTML_EMBED`) or the curator's model.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `MEMHTML_EXTRACT_ENTITIES`      | `on`                   | `off` removes the one model call per `apply` or `memory_write_batch` batch that extracts `memhtml-entity` metas the ops did not declare (`apps/cli/src/config.ts`); `MEMHTML_LLM=off` removes it too. On by default, like `MEMHTML_EMBED`, and it changes what a write STORES: extracted entities land in the files as if authored. The write waits for the model but never fails with it: a failed extraction is a logged warning and an unextracted batch.                                                                                                                                                                                                                                                                                                                |
| `MEMHTML_MCP_BIN`               | —                      | An explicit path to the `memhtml-mcp` entry point, read by the serve supervisor (`apps/cli/src/serve.ts::mcpEntryPoint`) and by `integrations install` and `integrations shell` (`apps/cli/src/integrations.ts::binaryOf`), which refuse a path that does not exist. Absent means the sibling-path default, since the two apps ship as one build. Set it for a split deployment; it locates the server rather than configuring the store.                                                                                                                                                                                                                                                                                                                                   |
| `MEMHTML_SESSION`               | —                      | The session this process writes through, for an agent runtime that exports one id per run to every subprocess, for example `run-<run id>`. Every `session` command that takes `--id` defaults to it, and `session put` and `session exec` start the session on first use. Unless `memhtml.config.json` sets `v1Doors` to `open`, the v1 doors that create a record refuse with `ERR_SESSION_BOUND`. Blank is unset.                                                                                                                                                                                                                                                                                                                                                         |
| `MEMHTML_COMMIT_DEADLINE_MS`    | `60000`                | How long `session commit` and `session rebase` wait for the head server's answer. `0` waits as long as the server takes. Past it the call fails with `ERR_STORAGE` and isn't retried locally, because the server may have moved the ref; read `session status`, where zero ops means the commit landed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `MEMHTML_EMBED_DEADLINE_MS`     | `450`                  | How long `head search` and the head server wait for a query embed before answering from the lexical arm with `vector.reason: "embed-timeout"`. `0` waits as long as the embed takes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `MEMHTML_EMBED_WARM_IDLE_MS`    | `0`                    | Read by `head serve` only. Off by default. Set, the server issues one one-token query embed after that long with no embed, so a proxy that drops idle connections stays warm. `45000` costs about 1,900 one-token embeds a day.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `MEMHTML_EXEC_POOL_SIZE`        | cores less one, 1 to 4 | Read by `head serve` only: how many `/v1/exec` sandbox workers run at once, from 1 to 64.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `MEMHTML_EXEC_WORKER_HEAP_MB`   | `2048`                 | Read by `head serve` only: each sandbox worker's heap limit, from 64 to 65536. A worker past it is stopped and replaced, and its job fails with `ERR_STORAGE`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `MEMHTML_MCP_HEAD`              | on                     | `off` sends every MCP `memory_search` and `memory_recall` to the index. By default both ask the head server first and fall back to the index.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `MEMHTML_CURATOR_MODEL`         | —                      | The default `--model` for `curate run` and `curate collapse`: `fake`, `bedrock:<modelId>`, or `proxy:<model>`. Unset, a proxy configured with `MEMHTML_LLM_BASE_URL` gets the default model, and otherwise the command needs `--model`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

These are declared in `apps/cli/src/config.ts` and reported by `memhtml manifest`, which also lists the two `OTEL_*` tracing variables. `MEMHTML_EMBED` and `MEMHTML_LLM` compare case-insensitively against `off` after trimming (`apps/cli/src/api-layer.ts::layerEmbedder`, `apps/cli/src/api-layer.ts::layerExtractorPort`). `MEMHTML_MCP_BIN` is the one that configures no store behavior at all, and it is disclosed anyway: an operator debugging a split deployment reads the manifest, and a variable the binary reads but does not declare is one they cannot discover. `--repo <path>` overrides `MEMHTML_ROOT` per call.

### The database

`index.db` and `state.db` are plain SQLite, opened through node's built-in `node:sqlite` — there is no third-party database dependency and no driver flags to keep in step. `sqlite3`, a GUI browser, or any other tool opens both files directly, which is what makes a stuck index inspectable without this binary.

Each connection sets `journal_mode = WAL`, `busy_timeout = 5000`, `foreign_keys = ON`, and `synchronous = NORMAL`, and registers one SQL function, `vector_distance_cos` (`packages/index/src/database.ts`). WAL is a persistent property of the file rather than of the connection, so every `index.db` ends up in that mode, while `state.db`, attached after the pragmas run, keeps a rollback journal. `NORMAL` synchronous can cost the last commits on power loss, which for a projection rebuildable from the git tree is not a durability question.

---

## 2. Initializing a store

```bash
export MEMHTML_ROOT=~/memhtml
memhtml init
memhtml index rebuild --embed
```

`memhtml init` is convergent: each step asks the repo what is already true and supplies only what is missing, so it reaches the same end state from an empty directory, from a fully scaffolded repo, and from one left half-initialized by an interrupted run (`packages/store/src/layout.ts::initRepo`).

**A git identity is a precondition, and its absence surfaces as `ERR_GIT`.** `memhtml init` commits the scaffold, and `git commit` refuses without one. So on a fresh container, a CI runner, or any sandbox with no `~/.gitconfig`, the very first command exits 1 with `ERR_GIT` and `git commit failed (exit 128)`, while git's own "Please tell me who you are" goes to stderr. Nothing is lost: `init` is convergent, so setting an identity and re-running carries the staged scaffold to a commit.

```bash
git config --global user.name "You"
git config --global user.email "you@example.com"
```

or supply it per-process, which needs no repository and no config file and is what an unattended agent should prefer:

```bash
export GIT_AUTHOR_NAME="memhtml" GIT_AUTHOR_EMAIL="memhtml@localhost"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
```

**`memhtml init` is required on a fresh clone.** `.gitattributes` marks every `index.html` listing and `sitemap.xml` `merge=ours`, and that attribute is INERT without the `merge.ours.driver` config (`packages/store/src/layout.ts::MERGE_OURS_DRIVER`). Git config is per-clone and is not cloned, so a clone that skips `memhtml init` merges generated files line by line, which can write conflict markers into one. Verify with `git -C "$MEMHTML_ROOT" config --get merge.ours.driver`; it must print `true`. `memhtml init` also sets `merge.directoryRenames=false`, so a merge never reads an archive move that emptied a directory as that directory's rename and moves another clone's new record there into `archive/`. `git -C "$MEMHTML_ROOT" config --get merge.directoryRenames` must print `false`. The setting protects the clone that runs the merge, so after an upgrade run `memhtml init` again in every existing clone, including one that only writes and pulls. `memhtml publish` sets it too, but only in the clone that publishes, so it is a fallback for publishing clones alone.

`.memhtml/index.db` and `.memhtml/state.db` are both gitignored (`packages/store/src/layout.ts::GITIGNORE`). A clone carries the TREE plus `.memhtml/state/access.jsonl` when the history it cloned holds one, which `memhtml state export` writes and commits. That sidecar is why `memhtml state import` is a step and not an optimization: without it the salience retrieval arm ranks files by their `updated_at` alone, a second recency arm, so ranking is silently poorer rather than broken (`packages/index/src/retrieval-sql.ts::salienceArm`).

---

## 3. Daily operation

```bash
memhtml write --title "One writer and many readers share the index" --type semantic \
  --claim "WAL admits a single writer at a time and any number of concurrent readers."
memhtml apply --file ops.jsonl        # many memories, ONE commit, ONE index pass
memhtml search "one writer many readers"
memhtml recall "one writer many readers" --budget 16000
memhtml read areas/inbox/some-memory.html
memhtml list --type semantic --limit 50
```

Reach for `memhtml apply` past about three memories in one task: a batch stages every file, makes one commit, and reindexes once, where N writes make N commits and pay N index passes. Atomic by default; `--continue-on-error` is best-effort. Both read stdin when `--file` is omitted or is `-`.

Nothing is deleted. `memhtml correct <target>` writes the superseding file and archives the target in one commit; `memhtml archive <path> --reason ...` moves the file into `archive/<YYYY>/`, or into `archive/<YYYY>.<n>/` when an earlier archiving holds that year's slot, and stamps it archived in its head. Pass `--include-archived` to see evicted memories. `memhtml reinforce <path>` bumps access bookkeeping under a 900-second per-path cooldown (`packages/domain/src/ranking.ts::REINFORCE_COOLDOWN_S`), so a loop reinforcing one path records one bump.

**What moves the access plane, if you are debugging a salience number.** `memhtml read <path>` and `memory_read` bump it — an explicit open is a chosen memory — and so does the `memhtml://file/{path}` MCP resource, which funnels through the same use case. `memhtml search` and `memhtml recall` do NOT, however many paths they return, and neither does a curation pass: those are the ranker's guess and the curator's sweep, and counting either makes the ranking teach itself. So a corpus that has been searched all day and never read has an empty `state.access`, and that is correct rather than a bug. `memhtml reinforce --signal positive|negative` is the explicit channel and is the only thing that moves the outcome EWMA. The salience arm also ignores `task` rows and anything under `resources/people/` entirely, so their access counts exist but never affect a rank.

Working-tree edits are legitimate too: `memhtml index update` projects uncommitted changes as well as committed ones, so a hand-edited file is searchable before you commit it — but you own the commit.

```cron
*/10 * * * *  cd $HOME && MEMHTML_ROOT=$HOME/memhtml memhtml index update --embed >> /var/log/memhtml/index.log 2>&1
17 * * * *    cd $HOME && MEMHTML_ROOT=$HOME/memhtml memhtml trace index      >> /var/log/memhtml/trace.log 2>&1
0 6 * * *     cd $HOME && MEMHTML_ROOT=$HOME/memhtml memhtml publish         >> /var/log/memhtml/publish.log 2>&1
0 7 * * *     cd $HOME && MEMHTML_ROOT=$HOME/memhtml memhtml doctor          >> /var/log/memhtml/doctor.log 2>&1
30 5 * * *    cd $HOME && MEMHTML_ROOT=$HOME/memhtml memhtml state export    >> /var/log/memhtml/state.log 2>&1
45 5 * * 0    cd $HOME && MEMHTML_ROOT=$HOME/memhtml memhtml session prune --older-than 14d >> /var/log/memhtml/prune.log 2>&1
```

Each is idempotent: an unchanged HEAD and a clean tree touch nothing.

---

## 4. The MCP server, and sharing a store

```bash
memhtml serve mcp
MEMHTML_MCP_BIN=/path/to/bin.js memhtml serve mcp   # explicit path, for a split deployment
```

15 tools (`apps/mcp/src/tools.ts`) and 2 resource templates (`apps/mcp/src/resources.ts`) over this same repo. Curation is deliberately absent from the tool surface: it is an operator action producing a reviewable branch, not something an agent triggers mid-conversation.

**A CLI command and a running server can share one repo.** WAL on `index.db` admits one writer at a time and any number of concurrent readers: readers never block the writer, a second writer waits rather than failing at once, and a wait that outlives `busy_timeout` (5 seconds) is retried with jittered exponential backoff for up to 20 seconds more (`packages/index/src/database.ts`). So `memhtml write` while `memhtml serve mcp` is serving the same store is a supported thing to do, and so is a periodic `index update` job you run yourself. Measure it yourself with `node scripts/probe-sqlite-concurrency.mjs`.

Retrying is safe because the error being retried is `SQLITE_BUSY` specifically: a lock the statement needed was not granted, so that statement, or the transaction it ran in, took no effect. A write inside a transaction rolls back before the retry, so the transaction re-runs whole rather than resuming.

What still needs care is a checked-out `curate/<date>` branch, for a reason that is about git rather than the database. `memhtml curate run` never checks its branch out and refuses the one your checkout has open, but while a person has one checked out, a CLI or MCP write, `task add`, `task status`, `publish`, `state export` and `doctor --fix` all commit onto it, and the commit is either merged as if it were curation or lost with `git branch -D`. A session commit still goes to the ref its session started on. Review a curate branch with `git log` and `git diff` instead of checking it out.

`memhtml serve mcp` holds no database of its own: it spawns `memhtml-mcp` with inherited stdio and waits (`apps/cli/src/serve.ts::serveMcp`), so the supervisor has no handle to conflict with the child. Ctrl-C on a terminal signals both processes, so it stops the server along with the supervisor and leaves no orphaned server holding the database open. A SIGINT or SIGTERM sent to the supervisor's process alone stops only the supervisor: the server keeps running, with the database open, until its stdin closes.

`memhtml eval discriminate` does not build the app layer either (`apps/cli/src/run.ts::run`): it measures the ranking stack against its own generated fixture corpus in a temp directory with an in-memory database and never reads your `index.db`. Deliberate — checking the gate is exactly what an operator wants while the server is up.

`memhtml status`, and `memory_status` through the same `statusReport`, write one WARN to stderr per call while the index is stale: `index describes <sha>, HEAD is <sha>; run memhtml index update --embed`. That line is for the operator of a `serve mcp` process, whose only view of the store is the server's log; the payload's `indexFresh` is for the caller who parses it.

---

## 5. The index, and when to rebuild

```bash
memhtml index update --embed     # only what moved since the watermark, plus the dirty tree
memhtml index rebuild --embed    # the whole tree at HEAD
memhtml index status             # watermark, vector space, per-table row counts
```

`--no-embed` turns either off and skips the embedding calls; the parse and the projection still run. `update --embed` embeds only its own batch's chunks (the pending scan is scoped to them, since an unscoped scan was the last store-scaled per-batch cost), so a chunk outside its pass that lacks a vector stays without one. Closing a store-wide embed gap is `memhtml index embed`'s job: it runs the unscoped scan in persisted slices, writes vectors and nothing else, is safe to rerun, and reports `embeddingsWritten` beside `embeddingsRemaining`, the chunks still without a vector after the pass. `memhtml index embed --dry-run` reports the gap and writes nothing. Vectors key on content hash either way, so a `git mv` issues zero Bedrock calls.

`update` is the daily verb. Reach for `rebuild` when the database file is gone or unopenable, when a migration adds a column the projection must recompute, or when a committed file `update` skipped now parses without an edit, because `update` reads only what moved since the watermark and what `git status` lists. `update` with no `index_state` row falls through to a rebuild on its own (`packages/index/src/indexer.ts::makeIndexer::update`), so it keeps working after the database is deleted, but that pass reads HEAD only and, with an embedder configured, embeds every chunk again. A rebuild empties every memory table, reprojects the tree, and lets the FTS triggers re-index the rows (`packages/index/src/indexer.ts::makeIndexer::truncateForRebuild`). It keeps the vectors: the `embeddings` rows in the configured vector space are stashed before the delete and put back for every chunk id the reprojection produced again, and chunk ids are content-addressed, so a rebuild over an unchanged tree re-embeds nothing and its report's `embeddingsPreserved` says how many it kept. Only a model change empties the vector plane. It destroys nothing outside `.memhtml/` and leaves the trace tables, the memory-session links, and the attached state plane alone.

**`index rebuild --no-embed` over a store that carries vectors is refused.** `--no-embed` is the harness flag, and it was run against a live store by accident: ten hours of `update --embed` later that store held 183 embeddings under 9,332 chunks, because an update embeds only its own batch. So when the `embeddings` table is non-empty and the stored model matches the configured one, the bare call exits 1 with `ERR_REBUILD_NO_EMBED_REFUSED`, names the count in `error` and in a WARN on stderr, and writes nothing. `--force` runs it anyway. The vectors survive either way; what the flag costs on a live store is that new or changed chunks stay without a vector until `memhtml index embed` runs.

**A vector-space mismatch is refused unless a rebuild migrates it.** `update`, `index embed`, and a rebuild that cannot write vectors (`--no-embed`, or `--embed` with `MEMHTML_EMBED=off`) call `guardEmbedModel()` before any write (`packages/index/src/indexer.ts::makeIndexer::guardEmbedModel`), so an index built under one embedding model can never accumulate rows under another: you get `ERR_EMBED_MODEL_MISMATCH` naming the stored space and the configured one. `memhtml index rebuild --embed` with an embedder configured skips the guard and migrates into the configured space. Deleting the database first also works, but it drops the trace tables and the memory-session links, and nothing brings the links back:

```bash
memhtml status                                     # read embedModel and embedderUp
rm -f "$MEMHTML_ROOT"/.memhtml/index.db "$MEMHTML_ROOT"/.memhtml/index.db-wal "$MEMHTML_ROOT"/.memhtml/index.db-shm
memhtml index rebuild --embed
```

Nothing in the tree is at risk, and `state.db` is a separate file this does not touch.

---

## 6. The state plane

```bash
memhtml state export      # write .memhtml/state/access.jsonl and commit it
memhtml state import      # replay the sidecar into state.db
```

`state.db` is gitignored, and unlike the index it cannot be rebuilt from git. Each access row holds a memory's access count (its opens and reinforcements), its reinforcement count (its positive and negative signals), the outcome EWMA, and the times of its last bump and its last signal. The committed sidecar `.memhtml/state/access.jsonl` carries those rows and nothing else from `state.db` (`apps/cli/src/state.ts::stateExport`, `packages/index/src/sidecar.ts::accessRows`). The export is byte-stable, so an unchanged plane produces an identical file and commits nothing. The import upserts rather than truncating (`apps/cli/src/state.ts::stateImport`). It keeps the larger of each access count and reinforcement count, sets each outcome EWMA to the file's value, and leaves a row the sidecar lacks as it was. An unparseable sidecar line is counted in `skipped` and never fatal. Nothing exports it for you, so the recurring block in section 3 runs `memhtml state export` once a day. Run the export on one machine only, and run it and push before that machine goes away.

### Multi-machine: `access.jsonl` merges line by line

Two machines both committing memories is the conflict path git handles. The sidecar is different. Git merges `.memhtml/state/access.jsonl` line by line, with no merge driver. Changes to lines that are not adjacent merge cleanly, and changes to the same or adjacent lines conflict, so two machines' counts for one memory never add up. `memhtml state import` keeps the larger of each count, so an import never lowers one. It never adds one machine's bumps to another's either, and it sets the outcome EWMA back to the file's value.

Mitigation today is one exporter: any other machine should run `memhtml state import` and leave `memhtml state export` alone. Its own reads still bump its `state.db`, but they never reach the sidecar. You detect a sidecar loss by hand, and nothing alarms on it: before a pull, run `git fetch` and then `git diff HEAD...@{upstream} -- .memhtml/state/access.jsonl`, and look for a `+` line with a lower `accessCount`, or a removed line not re-added under `archive/`. Real multi-machine use needs counters that merge in any order and still add up, such as per-machine sub-counters that are summed. Taking the larger value merges in any order but keeps only one machine's bumps, which is what `memhtml state import` already does.

---

## 7. Sessions, the head server, and curation

### Sessions

A session is a log of operations over one version of the corpus, landed as one commit. The log lives at `.memhtml/sessions/<id>.json`, and `memhtml session status --id <id>` reports its ops and paths.

```bash
memhtml session start --id s1                      # on refs/heads/main unless --ref names another ref
memhtml session exec --id s1 <<'SH'
grep -rl 'content="system:memhtml"' /mnt/memhtml/projects | wc -l
SH
memhtml session put --id s1 --file ops.jsonl       # JSONL write lines, like apply's
memhtml session commit --id s1 --message "three facts"
```

A commit that answers `rebase-needed` means another writer landed first or git couldn't lock the ref. Run `memhtml session rebase --id s1` and commit again. A `refused` answer names each violation, and `--drop-refused` takes the refused ops out of the log, records them in `<id>.dropped.jsonl`, and commits the rest. A `worktree-dirty` answer means the checkout has uncommitted changes at a path the commit touches.

Session state builds up. `memhtml session prune --older-than 7d --dry-run` reports what a prune would remove, and the same command without `--dry-run` removes it. It never removes a log that holds ops. It lists one older than the cutoff under `unlanded` for you to commit.

### The head server

`memhtml head serve` keeps the head loaded and answers on `.memhtml/head.sock`. The CLI and the MCP server use it when it's up and work without it when it isn't. Run one server per store, under a supervisor:

```ini
# ~/.config/systemd/user/memhtml-head@.service
[Unit]
Description=memhtml head server for %f

[Service]
Type=exec
ExecStart=/path/to/node /path/to/memhtml/dist/memhtml.mjs head serve --repo %f
Restart=on-failure
RestartSec=2
KillSignal=SIGTERM
TimeoutStopSec=10

[Install]
WantedBy=default.target
```

```bash
unit="memhtml-head@$(systemd-escape --path "$MEMHTML_ROOT").service"
systemctl --user daemon-reload && systemctl --user enable --now "$unit"
memhtml head status                                # source reads "server" when it answered
```

A second server for the same store exits 1 with `ERR_HEAD_SERVER_RUNNING`. A socket left by a killed server is replaced on the next start. `memhtml head embed` fills the vector cache under `.memhtml/vectors/`, and a running server picks up the new file on its next request.

### The store policy

`memhtml.config.json` at the store root sets the write bar, the `v1Doors` mode, and the curator's writer buckets and placement quota. Commit it like any other file. It applies on the next decision with no restart.

```bash
memhtml config                                     # the effective policy, and where each value came from
```

A malformed file fails every command that needs it with `ERR_STORE_CONFIG` until you fix it. Reads, search, and status don't read it.

### Curation

Curation runs as a session on a `curate/<date>` branch, and only `curate merge` lands it on `main`.

```bash
memhtml curate run --model bedrock:global.anthropic.claude-opus-5
memhtml curate collapse --model bedrock:global.anthropic.claude-opus-5 --dry-run
git log --stat main..curate/$(date -u +%F)        # read what it did
memhtml curate merge curate/$(date -u +%F)
```

`curate merge` scores retrieval on both versions with the head gate and refuses a landing that makes it worse, with `ERR_DISCRIMINATION_FAILED`. When `main` moved since the curator ran, it replays the branch's operations onto `main`'s tip as one commit, and it refuses a branch that holds an edit a person made by hand. `docs/design.md` §23 describes the curation door.

**Removed in 0.16.** The `memhtml sleep` commands and the consolidator are gone, and `curate run`, `curate collapse`, and `curate merge` replace them. The upgrade steps are at https://memhtml.github.io/learn/operations/migrate-to-0-16/.

---

## 8. The discrimination gate

```bash
memhtml eval discriminate                       # fake mode: deterministic, no credentials
memhtml eval discriminate --mode live           # the same probes against Bedrock's vector space
memhtml eval discriminate --seed 20260802 --size 200 --probes 36 --mrr-floor 0.85
```

Every probe must outrank its own wrong-fact twins. The default MRR floor is `0.85` (`packages/eval/src/discriminate.ts::MRR_FLOOR`); lowering it is a deliberate, visible choice. A failing run's corpus comes back from its `--seed` and `--now` together, and the failure envelope prints neither. **Exit 1 with `ERR_DISCRIMINATION_FAILED` on a failed gate**: a refusable gate that exited 0 and left the verdict in the payload is one every shell caller forgets to read.

`fake` is what CI measures and a pass there is a real pass. `live` WITHOUT `AWS_BEARER_TOKEN_BEDROCK`, or with it blank, skips the run and exits 1 with `ERR_DISCRIMINATION_FAILED`, an `error` that says it did NOT run, and a loud `logError` on stderr (`packages/eval/src/run.ts::runDiscrimination`). **A skipped run fails, and nothing was measured**: a skipped quality gate must never look like a passing one. Re-run with credentials, or run `--mode fake`.

---

## 9. Doctor and publish

```bash
memhtml doctor          # eleven checks, thirteen findings: the twelve below plus untypedEntities
memhtml doctor --fix    # repairs dangling and orphanAccessRows, the two that need no judgment call
memhtml publish         # regenerate index.html listings and sitemap.xml from the index, remove stale listings, and commit
```

| Finding                    | Meaning                                                                                                                                                                                                                                                                                                                    | Fix                                                                                                                                                                                                                                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dangling`                 | A `<link>` points at a path the tree does not hold.                                                                                                                                                                                                                                                                        | `--fix` rewrites it to the newest archive path, or drops it when the target is gone, and commits; the finding clears after `memhtml index update`.                                                                                                                                                        |
| `orphanAccessRows`         | A `state.access` row whose path left the tree.                                                                                                                                                                                                                                                                             | `--fix` prunes it.                                                                                                                                                                                                                                                                                        |
| `inboxCrowded`             | Over 20 active files under `areas/inbox/`, its tasks included. Unplaced memories mean the placement rules stopped matching what agents write.                                                                                                                                                                              | Re-place the memories, or revisit the rules. Drain the tasks (`inboxTasksCrowded`).                                                                                                                                                                                                                       |
| `inboxTasksCrowded`        | Over 10 open tasks in `areas/inbox/tasks/`: work with no project.                                                                                                                                                                                                                                                          | Drain it. A task inbox is meant to be drained, not accumulated.                                                                                                                                                                                                                                           |
| `overdueTasks`             | An open task whose `memhtml-due` has passed.                                                                                                                                                                                                                                                                               | Do the work or move its `memhtml-due`. Search excludes a task by default; `memhtml task list --due-before <date>` also reads `due_at`.                                                                                                                                                                    |
| `staleBlockers`            | A `blocks` edge whose blocker is archived or absent.                                                                                                                                                                                                                                                                       | Decide whether the blocked task is ready. Each file alone is valid; only the pair is wrong.                                                                                                                                                                                                               |
| `warnings`                 | An element outside the closed vocabulary. The file still indexes.                                                                                                                                                                                                                                                          | Author's intent — doctor will not guess.                                                                                                                                                                                                                                                                  |
| `unparseable`              | An indexed file that no longer parses. A file the index skipped is never listed, and `memhtml index rebuild` skips every such file, so after one only the rebuild's `skipped` names it.                                                                                                                                    | Read the violations with `memhtml read <path>`.                                                                                                                                                                                                                                                           |
| `nestedArchivePaths`       | A path under `archive/<YYYY>/archive/` or `archive/<YYYY>.<n>/archive/`: a record archived a second time, which the store refuses to do, so the tree was written before that refusal or moved by hand.                                                                                                                     | `git mv` it back to `archive/<YYYY>/<original path>` and re-point every link that names it, in one commit, then `memhtml index update`.                                                                                                                                                                   |
| `indexFresh: false`        | The index does not describe HEAD.                                                                                                                                                                                                                                                                                          | `memhtml index update --embed`. After a rebuild that died partway, `update` refuses with `ERR_INDEX_STALE`; run `memhtml index rebuild`.                                                                                                                                                                  |
| `embedModelMatches: false` | Stored vectors are in a different space from the configured one.                                                                                                                                                                                                                                                           | `memhtml index rebuild --embed` with an embedder configured migrates the space in place, keeping the trace tables and the memory-session links (§5).                                                                                                                                                      |
| `vectorCoverageLow: true`  | Under `vectorCoverageFloor` of the chunks carry a vector in the configured space, while the plane is in use (a vector in that space exists, or an embedder is configured). Search then turns off the vector arm and reports `degraded: true`. A store with zero vectors and no embedder is lexical-only and stays healthy. | `memhtml index embed` backfills the missing vectors; `memhtml index rebuild --embed` rebuilds everything. Zero vectors with an embedder bound is usually `MEMHTML_EMBED=on` with no credential: set `MEMHTML_EMBED=off` if the store should not embed. `vectorCoverageRemedy` carries only the first two. |

Thresholds are `INBOX_WARN_DEPTH` 20 and `INBOX_TASK_WARN_DEPTH` 10 (`apps/cli/src/doctor.ts::INBOX_WARN_DEPTH`, `apps/cli/src/doctor.ts::INBOX_TASK_WARN_DEPTH`). `--fix` splices the changed bytes in place (`apps/cli/src/repair.ts`) rather than writing through the serializer, because a repair routed through the serializer would move the content hash of every file it touched.

**Read `repaired.failedWrites` before believing a `--fix` run.** The report is `repaired: { rewritten, dropped, failedWrites, prunedAccessRows, commitSha }` (`apps/cli/src/doctor.ts::RepairReport`), and a repair whose write failed lands in `failedWrites` naming the source path: it is NOT counted under `rewritten` or `dropped` and it is never staged, because staging the unchanged file would commit the pre-repair bytes under a message claiming a repair. So a path in `failedWrites` is still a live finding and the next `memhtml doctor` reports it again; that is usually a permissions or disk problem on that one file, worth fixing before re-running. A source file doctor cannot read is skipped and counted in none of the three. Until `memhtml index update` runs, the next `memhtml doctor` also lists the links `--fix` repaired, because `--fix` commits without updating the index. `memhtml publish` builds from the index, so run `memhtml index update` first. It is deterministic to the byte, so a second run in a row writes nothing and commits nothing (`apps/cli/src/publish.ts::publish`). After a merge or a rebase, a generated artifact holds one side's copy: `merge=ours` keeps this side's on a merge and the upstream's on a rebase. Regenerate it with `memhtml index update` and `memhtml publish` rather than hand-edit it.

---

## 10. Traces

```bash
memhtml trace index                       # scan $MEMHTML_TRACE_ROOT for Claude Code transcripts
memhtml trace search "some prompt text"
memhtml trace links --session-id 0d8f…
memhtml trace links --path areas/inbox/some-memory.html
```

The scan reads only what changed, against a size + mtime + byte-offset watermark (`packages/traces/src/watermark.ts::watermarkPlan`), so an unchanged corpus reads zero bytes rather than opening every transcript again. Both size and mtime must match to skip: size alone would miss an in-place rewrite. `$MEMHTML_TRACE_ROOT` is read-only and never written.

**The report accounts for every file the scan planned to read**, and the identity is `skipped + tailed + rescanned + filesFailed` (`apps/cli/src/operations.ts::indexTraces`, `packages/traces/src/scan.ts::ScanReport::failed`). A file the scan could not read is therefore visible as `filesFailed` rather than absorbed into a smaller-looking sweep: a transcript removed after the scan listed it, or one whose permissions changed, shows up here, and the next run that lists it tries it again. `sessionsWritten` answers a different question and is not a fourth term of that identity: it counts the files for which a `traces` row was actually written, so a run can tail a file and write no row, and comparing the two is how you tell "read the bytes" from "indexed the session". `memhtml trace search` is FTS over session first-prompts and AI titles and never enters memory retrieval. `memhtml trace links` with neither `--session-id` nor `--path` is a refusal, not a scan of the whole table (`apps/cli/src/operations.ts::traceLinks`). The trace tables are never touched by a memory rebuild (`packages/index/src/indexer.ts::makeIndexer::truncateForRebuild` empties only `packages/index/src/schema-const.ts::MEMORY_TABLES`), so a rebuild does not cost a re-walk of `~/.claude`.

---

## 11. Diagnosing retrieval

```bash
memhtml status           # HEAD, dirty paths, counts by type, edges, index freshness, embedder state
memhtml index status     # the watermark, the vector space, per-table row counts
memhtml doctor
```

- `indexFresh: false` → `memhtml index update --embed`; after a rebuild that died partway, `update` refuses with `ERR_INDEX_STALE`, and `memhtml index rebuild` is the recovery. "Fresh" means the commit the index describes is HEAD (`apps/cli/src/operations.ts::statusReport`).
- `embedderUp: false` → the stored watermark disagrees with the configured model, or there are zero vectors (`apps/cli/src/operations.ts::statusReport`). Read off the stored watermark rather than by probing Bedrock, so it never fails for a reason unrelated to the corpus. Zero vectors under a matching model is the expected reading under `MEMHTML_EMBED=off`, and otherwise a gap `memhtml index embed` closes without a rebuild.
- `degraded: true` on a search response → the vector arm did not fire. Under `MEMHTML_EMBED=off` that is the expected reading. Otherwise read `vectorCoverage` beside it: low (under `MEMHTML_VECTOR_COVERAGE_FLOOR`, default `0.95`) means the index is sparsely embedded and the arm was dropped on purpose, so run `memhtml index embed`; high means the query embedder returned nothing, so check `MEMHTML_AWS_REGION` and the Bedrock credential. Search still works on the lexical floor either way.
- `vectorCoverage` below the floor on `memhtml status` or `memhtml index status` while `embedderUp` is true → the incident shape of issue #141: a `rebuild --no-embed` followed by incremental updates embeds only the newest files, and those few then outrank every exact match. `memhtml index embed` is the fix; `doctor` reports it as `vectorCoverageLow`.
- Quality feels wrong but nothing errors → `memhtml eval discriminate`. That is what it is for.

**Query text should never cause a driver error.** Query text goes through the FTS sanitizer before it reaches MATCH (`packages/index/src/fts-query.ts::ftsQueryForms`, `packages/index/src/fts-query.ts::sanitizeFtsQuery`), because several forms common in prose are hard driver errors rather than empty results: an apostrophe (`don't`), a `type:name` entity reference (`service:checkout-api`), and a leading hyphen, which FTS reads as negation. A query that fails with a driver error means the sanitizer was bypassed, which is a bug and not a configuration problem.

**Error codes** are the `ERROR_CODES` list, which `memhtml manifest` and `AGENTS.md` print in full (`apps/cli/src/envelope.ts::ERROR_CODES`). The list is append-only by the project's rule. Branch on `code`, never on the `error` prose. Most failures carry `suggestions`, mostly commands you can run (`apps/cli/src/errors.ts::SUGGESTIONS`). The suite builds every `SUGGESTIONS` entry for a sample failure and checks each `memhtml …` suggestion it returns against the command table, which catches a renamed command that one of those suggestions still names. `ERR_REPO_REQUIRED` is the exit-2 refusal `MEMHTML_REFUSE_ENV_ROOT` (section 1) produces for a call that opens a repo without `--repo`; the first suggestion is the flag spelling.

Three of those codes come from the usage surface and are worth reading precisely, because each names a different fix. `ERR_INVALID_FLAG` on a flag that exists elsewhere means the flag is real but not on THIS command — flags are validated against the command's own spec plus the two globals, never the union, so `memhtml list --status todo` is refused rather than answered unfiltered, and the suggestions name the commands that do take it (`apps/cli/src/run.ts::validateAgainst`). `ERR_UNEXPECTED_ARGUMENT` is a positional past what the command declares, so the fix is dropping a word rather than adding one (`apps/cli/src/run.ts::surplusArgs`). And `--as-of` outside the `YYYY-MM-DD` / `YYYY-MM-DDThh:mm:ssZ` grammar is `ERR_INVALID_FLAG` at exit 2 before any service is built, because the value is compared as TEXT in SQL and an unsortable one selects a different window rather than failing (`apps/cli/src/run.ts::asOfFlag`).

**An occupied explicit `--path` is `ERR_WRITE_CONFLICT`, and nothing is written or committed.** Nothing in this corpus is overwritten, and an explicit path gets no `-2` collision suffix either, so the recovery is `memhtml correct <path>` — which writes the superseding memory and archives what it replaces in one commit (`apps/cli/src/errors.ts::SUGGESTIONS::WriteConflict`).

**`ERR_INDEX_STALE` names exactly one recovery: `memhtml index rebuild`.** `memhtml index update` RAISES the tag after an interrupted rebuild: it refuses a watermark row with no commit on it rather than diffing from nothing, so a rebuild is the call that repopulates the tables the interrupted pass left partial (`packages/index/src/indexer.ts::makeIndexer::update`, `apps/cli/src/errors.ts::SUGGESTIONS::IndexStale`).

**`ERR_REBUILD_NO_EMBED_REFUSED` is the `--no-embed` interlock from §5.** The store carries vectors and the call, `--no-embed` or any rebuild under `MEMHTML_EMBED=off`, would leave every new or changed chunk without one. `memhtml index rebuild --embed` with an embedder configured embeds them, `memhtml index rebuild --no-embed --force` is the operator saying the gap is understood, and `memhtml index embed` closes a gap that already exists.

---

## 12. Disaster recovery

As long as the tree and the sidecar are pushed, losing `.memhtml/` costs the time and the Bedrock calls of a rebuild. It also loses the access history since the last pushed `state export`, any session operations that never landed, the memory-session links that `memhtml trace links` reads, and the trace rows of every transcript no longer under `$MEMHTML_TRACE_ROOT`.

```bash
git clone <remote> ~/memhtml
cd ~/memhtml
export MEMHTML_ROOT=~/memhtml

memhtml init                      # re-set merge.ours.driver — per-clone, not cloned
memhtml state import              # restore the access plane from .memhtml/state/access.jsonl
memhtml index rebuild --embed     # reproject the tree

memhtml status                    # indexFresh true, embedderUp true, counts match the tree
memhtml doctor                    # expect healthy
memhtml eval discriminate         # expect passed true
```

Order matters. Run `memhtml init` first, because the merge driver is per-clone. Run `memhtml state import` before any export, because an export on a clone that has not imported commits that clone's own rows, or an empty file, over the sidecar; the import also gives the salience arm the sidecar's history on the first query. Run the rebuild last, because it is the only step costing Bedrock calls and the one you re-run if it is interrupted.

The git tree is the system of record: every memory, every authored `<link>`, every `<meta>`, and the history of every eviction via `git log --follow`. `.memhtml/state/access.jsonl` is committed too. The memory rows of `index.db` (embeddings, authored edges, chunks and full-text search) are a projection of the tree and rebuild from it, with Bedrock calls for the embeddings. `state.db` rebuilds from the sidecar only, so any access bump since the last pushed export is lost, and the recurring block in section 3 exports once a day but never pushes. The trace tables come back by re-running `memhtml trace index`, which re-walks `$MEMHTML_TRACE_ROOT` from a zero watermark: slow, and it brings back only the transcripts still under the root. The memory-session links that `memhtml trace links` reads live in `index.db` too (`packages/index/migrations/0005_traces.sql`), and nothing rebuilds them, because only the operation that touched a memory records its link (`apps/cli/src/operations.ts::recordLink`). An unmerged `curate/<date>` branch is lost unless it was pushed; run `memhtml curate run` again, since a run never moved `main`. A session's operations that never landed, in `.memhtml/sessions/`, are gone, and the agent that made them has to write them again.
