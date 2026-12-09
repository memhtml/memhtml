---
title: Packages and dependency direction
description: The layering, the tests that hold domain and html to their permitted imports, the composition root that wires the store and the index, and why fourteen libraries and two apps ship as one package.
---

## 1. The packages

| Package                | Role                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `contracts`            | Schemas, enums, errors, path algebra. Zero I/O.                                            |
| `domain`               | Pure math: retention, decay, rank fusion, diversification, graph analysis, merge guards.   |
| `html`                 | Parse, serialize, hash, and byte-splice the memory file format.                            |
| `store`                | Git-backed file store and its git runner: write, read, correct, archive, supersede, link.  |
| `head`                 | The corpus at one commit as an immutable in-memory version, its search, and the head gate. |
| `session`              | Session logs, validation and the write bar, the commit path, the checkout lock, prune.     |
| `snapshot`             | Apache Arrow snapshots of a head and the vector cache, and their pruning.                  |
| `curator`              | The curator's model loop, its charters, its budget, and the collapse planner.              |
| `index`                | SQLite service, migrations, indexer, projection, retrieval.                                |
| `traces`               | Streaming session-JSONL parser and scanner.                                                |
| `llm`                  | Embeddings and structured output over one client: Bedrock directly or an HTTP LLM proxy.   |
| `eval`                 | The retrieval quality gate and its generated fixture corpus.                               |
| `integrations`         | Render and transact a coding agent's wiring: MCP entry, hooks, block, skill, receipt.      |
| `telemetry`            | The opt-in OTLP trace exporter. It exports only when `OTEL_EXPORTER_OTLP_ENDPOINT` is set. |
| `apps/cli`, `apps/mcp` | The `memhtml` binary and the `memhtml-mcp` stdio server.                                   |

## 2. Direction

Dependencies point inward. `contracts` imports only `effect`. `html` imports `contracts`, and `domain` re-exports one `contracts` type and imports only `effect` at run time. `store` adds `html`. `index` sits on `contracts`, `domain`, and `html`. It imports neither `store` nor `llm`: git and the embedder reach it as ports it declares itself. `traces` imports `contracts` and no other workspace package. `eval` sits above `index`, `store`, and `llm`. `integrations` sits directly on `contracts` and no other workspace package, because rendering a host's config and editing a file need neither the store nor the index.

The packages the session commands use form a second column beside the index. `head` sits on `contracts`, `domain`, `html`, and `store`, which it reads git through. `session` sits on `contracts`, `domain`, and `html` and never imports `store`. It runs git itself with a temporary index of its own, because the store's git service strips `GIT_INDEX_FILE` from every child process. `snapshot` sits on `contracts` alone and adds `apache-arrow`. `curator` sits on `contracts`, `domain`, `html`, `head`, `session`, and `llm`. `telemetry` imports only `effect`.

```
contracts ← domain, html ← index (+llm) ← eval (+store), traces ← apps/cli ← apps/mcp
contracts ← integrations ← apps/cli
contracts ← domain, html ← session ← curator (+head, +llm) ← apps/cli
contracts ← html ← store ← head (+domain) ← curator
contracts ← snapshot ← apps/cli
telemetry ← apps/cli, apps/mcp
```

Each arrow in the diagram is a `dependencies` entry in some manifest, and two of them no source file uses: `llm` in `index`, and `index` in `traces`. pnpm links into a package only the workspace packages its manifest declares, so an import of an undeclared one fails to resolve at `typecheck`, which covers the test files as well (`tsconfig.check.json`). Each `tsconfig.json` lists its package's workspace `dependencies` as project references, which give `tsc -b` its build order.

`apps/mcp` depends on `@memhtml/cli` instead of composing the service graph again, so there is one answer to which database, which git root, and which vector space (`apps/mcp/src/server.ts::layerServer`).

## 3. A test enforces purity

`packages/domain/tests/layering.test.ts` reads every emitted `.js` file under the package's `dist/` and fails on an import of anything but `effect` or a relative path, and on any mention of a forbidden name; the names include `node:sqlite`, `@aws-sdk`, and `node:fs`. Math that needed infrastructure in order to be tested would let a caller's I/O failure surface as a scoring bug. `packages/html/tests/layering.test.ts` holds `html` to its own list of permitted imports the same way.

Both tests keep the storage engine out of the pure packages, `domain` and `html`. The two database planes are plain SQLite, opened by `index` through Node's built-in `node:sqlite` (`packages/index/src/database.ts::makeDatabase`), a name both tests forbid.

## 4. One composition root, and the one cycle it breaks

`layerApp` (`apps/cli/src/api-layer.ts::layerApp`, `apps/cli/src/api-layer.ts::layerCore`) wires the services behind the store and the index. They include git, both database planes on one connection, the store, the indexer, and retrieval. The design's one dependency cycle is broken there. The store needs a SQL lookup to answer whether an active file already holds some content, and `@memhtml/store` contains no SQL, so the lookup arrives as a function passed in (`packages/store/src/store.ts::DedupeLookup`). Every `session`, `head`, and `curate` command resolves the root itself and never builds this layer (`apps/cli/src/run.ts::isV2Command`).

One other function arrives the same way and for the same reason: the `onMove` hook the store calls when it archives a path, which keeps the state plane's keys in step for that move (`packages/store/src/store.ts::MoveCallback`, `packages/store/src/store.ts::makeStore::stageArchive`, `apps/cli/src/api-layer.ts::layerStore`); a session commit moves paths without it (`packages/session/src/commit.ts::stage`). Both hooks keep a layer's dependency direction intact while letting the composition root state the wiring in one visible place.

## 5. Many packages, one published package

Every package above is `private`. `npm publish` refuses a private package, so none of them can reach a registry, and one assembled `memhtml` is published instead — carrying two binaries, `memhtml` and `memhtml-mcp`. The layering on this page is the shape of the SOURCE. It is not a distribution surface, and the fourteen libraries had no consumer outside this repository to be a surface for.

The published contract is the two binaries and the JSON envelope they write. The package declares no `exports` map, deliberately: an entry point is a promise, adding one later is a minor version bump, and removing one is a breaking change, so the reversible direction is the one left open.

Assembly bundles them with [tsdown](https://tsdown.dev) and copies out the files that cannot be bundled. Some files are found through a path resolved from the reading module's own location at run time: the index's two migration directories, the CLI's `guest/` scripts, and the curator's two prompt files. After bundling that location is `dist/`, so each is copied to the package root one level above it. Every third-party dependency stays outside the bundle and is declared in the published `dependencies`. Two of them have to, because their FILES are read rather than imported: `node-html-parser`, read from disk into the QuickJS guest that [code-mode](/glossary/#code-mode) runs, and `highlight.js`, loaded through `createRequire` on the first language detection.

The artifact has a gate of its own, because no other tier can see it. Every suite described in [Testing posture](/internals/testing-posture/) resolves `@memhtml/*` through the workspace, where each asset is present whether or not anything declares it. `mise run package:smoke` installs the tarball into a throwaway directory and drives every command, every MCP tool, and every published MCP resource template through the installed binary — 66 checks as of v0.6.0. All three surfaces are ENUMERATED from the artifact itself, out of `memhtml manifest`, `tools/list`, and `resources/templates/list`, so a new command, tool, or template fails a census rather than going untested. The script names no count of its own; it reports `checks: results.length`.

The resource surface needs its own coverage because `resources/read` is a second RPC family with a router of its own, and no tool check reaches it. A route's named parameter stops at the next `/` while every memory path is multi-segment, so the whole resource surface can be unreachable from an install with every other check green — which is why the read census also refuses a single-segment test value before it believes a read.
