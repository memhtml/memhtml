---
title: Testing posture
description: A real driver and a real git binary, fakes for the embedder and the model, property tests, and a quality gate that refuses on one inversion.
---

## 1. Real driver, real git

The `@memhtml/index` suites and the discrimination gate drive the real SQLite driver against `":memory:"` with the real migrations (`packages/index/src/database.ts::makeDatabase`). The CLI and integration suites open the same driver on a file inside a temp repository, because every command in one test must see the last one's writes. The suites that need git run the real git binary against a repository in a temp directory (`packages/store/src/git.ts::makeGit`, `packages/store/src/testing.ts::makeFixtureRepo`).

A fake driver would verify the shape of the calls and miss every constraint the database enforces. A fake git would verify that the right strings were assembled and miss every state transition they cause.

The embedder and the model, the edges that reach the network, are faked: a deterministic hash-seeded embedder whose cosine relations are a pure function of the text (`packages/eval/src/harness.ts::fakeEmbedder`, `packages/eval/src/harness.ts::fakeVector`), a failing embedder for exercising the degraded path (`packages/eval/src/harness.ts::failingEmbedder`), and a scripted model built on the AI SDK's mock model (`packages/curator/src/fake-model.ts::fakeCuratorModel`). Each is an ordinary in-process object that takes the place of the real client. Tests of the network clients themselves hand them a loopback server, an injected `fetch` or a recording client, and some tests wrap the real git, or stub one service, to make a single step fail or stall.

## 2. Property tests

`fast-check` covers `@memhtml/domain` and `@memhtml/html`, and the other packages that use it include `@memhtml/contracts`, `@memhtml/index`, `@memhtml/head`, `@memhtml/session` and `@memhtml/snapshot`. The assertions that carry the most weight:

- the content hash is invariant under metadata-only edits, generated as `setMeta`, `addMeta`, `removeMeta` and `addLink` calls;
- `originalPathFor(archivePathFor(p, y)) === p` for every generated memory path `p` and year `y`, in `@memhtml/contracts`;
- every shipped weight profile sums to exactly 1.0 under compensated summation, asserted over the fixed list of profiles;
- each retention band boundary is owned by the lower band;
- confidence decay is non-increasing everywhere and never crosses its floor from above;
- rank fusion is strictly decreasing in rank and insensitive to the order of the arms;
- the diversification pass returns a duplicate-free subsequence of its input;
- each divergence predicate is symmetric;
- label propagation yields the same partition for the same edge list;
- the pure cooldown function agrees with the SQL at the boundary, in `@memhtml/index` against a real database.

## 3. The discrimination gate

The discrimination gate asks one question: does the retrieval stack rank a memory above a nearly identical, deliberately wrong version of itself (`packages/eval/src/discriminate.ts::discriminate`)? The wrong versions are called controls.

Controls are derived mechanically from the target by the three divergence families, meaning a negation flip, a numeric flip, and a qualifier flip. Each control is then validated against its own family's predicate, so a control that failed to diverge is discarded rather than scored (`packages/eval/src/controls.ts::DivergenceFamily`, `packages/eval/src/controls.ts::deriveControl`). Mechanical derivation is what makes them high-cosine wrong-fact adversaries by construction rather than by an author's imagination.

### 3.1. Two numbers, and the strict one is the gate

The report carries two mean reciprocal ranks over the same probes, each measured in its own coordinate space (`packages/eval/src/discriminate.ts::DiscriminationReport::mrr`, `packages/eval/src/discriminate.ts::DiscriminationReport::corpusMrr`).

`mrr` is the mean reciprocal rank measured in the space of `{target} ∪ controls` alone, against a floor of 0.85 (`packages/eval/src/discriminate.ts::MRR_FLOOR`). The refusal, though, is per-probe and absolute: a single target ranked at or below any of its own controls is an inversion, and one inversion fails the run whatever MRR says. An aggregate on its own can be bought by thirty easy probes covering one broken one. A run with probes and no inversions has an `mrr` of exactly 1, so the floor decides the verdict only when it is set above 1 (`packages/eval/src/discriminate.ts::summarize`). A control the search never returned counts as outranked by a target it did return, and a target it never returned is an inversion, since being absent is worse than being last.

`corpusMrr` uses the target's rank in the whole hit list of up to 40 rather than among its own controls, counts a target missing from it as `0`, and is reported rather than gated, so reading a low value as a retrieval defect would confuse the two coordinate spaces the two field names exist to keep apart (`packages/eval/src/discriminate.ts::DiscriminationReport::corpusMrr`).

### 3.2. A skipped gate never looks like a passing one

A skipped run is reported as a failure (`packages/eval/src/run.ts::runDiscrimination`). Fake mode needs no credentials and is what CI measures. Live mode without `AWS_BEARER_TOKEN_BEDROCK` returns `skipped: true` and `passed: false` with a loud stderr line, and `memhtml eval discriminate` prints that as an `ERR_DISCRIMINATION_FAILED` failure at exit 1, never as a green report. A caller who asked for live and got a silent fake would be told the real vector space discriminates when nothing had measured it.

### 3.3. Where the gate is wired

The gate is wired in three places. `memhtml eval discriminate` exits non-zero on any inversion. The repository-wide check runs the gate in process as a `test:eval` task (`packages/eval/eval/discriminate.test.ts`), and the package smoke runs the command in fake mode from the installed package (`scripts/smoke-package.mjs`).

## 4. Standing hazards this suite is written against

Four failure modes have each cost real debugging time here, and each is now a rule for writing a test.

- A clean-database test can pass against a real bug. Where a table is shared across entities, seed a neighbor's rows and not only the subject's. Window bounds derived from a table-global sequence agree exactly with the correct projection in an empty database. `apps/cli/tests/resolve.test.ts` seeds a second chain beside its subject because the tables it reads are shared by every memory.
- Mutation-verify every lock you call a lock. Roughly a quarter of candidate regression tests written in this repository were vacuous until someone reverted the fix and watched them fail.
- A wrong count reads as a finding. `0/410 edges resolved` and `withClaim: 0` were both bugs in the probe: path normalization in the first case, and in the second a selector of `article > mark`, which matches nothing because the markup is `<article><p><mark>`. A census probe asserts an independently derived total and never merely reports one.
- Assert shape where correctness and cost diverge. Capture `EXPLAIN QUERY PLAN` output for the statement the code ships to prove the planner uses the index it was written for, since the rows come back either way (`apps/cli/tests/e2e.test.ts`, `packages/index/tests/retrieval.test.ts`).

## 5. What integration tests are for

`tests-integration` runs with file parallelism off and a long timeout (`tests-integration/vitest.config.ts`), because many of its suites initialize a git repository and open a database on disk. That cost buys state semantics across successive calls, which a fake cannot give.

Every defect this system has had in that class was green under a stateless fake and red against the real adapter. The list so far is a bare `SET` in a pool configure callback, a resolve-then-read join that came back empty against a real database, and a queue contaminated by a neighbor's rows. Each fix was regression-locked by a test proven to fail on the bug.

## 6. The docs site and its browser tier

The docs site has its own suites under `apps/docs/tests`, in two tiers. The default tier (`apps/docs/vitest.config.ts`) runs in the `test` task once the site is built and typechecked (`turbo.json`). Its checks include a scan of the built HTML pages, the `.md` twins and the llms bundles for denied terms (`apps/docs/tests/built-site.test.ts`), resolution of internal links and fragments on the built pages (`apps/docs/tests/internal-links.test.ts`), and a case that `astro check` refuses a type error the build accepts (`apps/docs/tests/typecheck-gate.test.ts`).

The suites that launch a browser are `apps/docs/tests/a11y.test.ts` and `apps/docs/tests/layout-stability.test.ts`. They are the browser tier: a config of their own with file parallelism off (`apps/docs/vitest.a11y.config.ts`), run by the `test:a11y` task, which the repository-wide check includes (`package.json`). Each serves `apps/docs/dist` on a loopback port and drives Chromium through Playwright over `apps/docs/src/gates.ts::AUDITED_PAGES`, a fixed list, not the whole site.

The accessibility suite runs axe with `apps/docs/tests/a11y.test.ts::AXE_OPTIONS` and fails on a violation outside the declared baseline (`apps/docs/src/gates.ts::KNOWN_A11Y_FAILURES`) or a baseline entry that no longer fails. The layout suite sums each page's layout shifts from before load until a wait after the network goes idle, sets aside those a declared entry covers (`apps/docs/src/gates.ts::KNOWN_LAYOUT_SHIFTS`), and fails unless the rest total less than `apps/docs/src/gates.ts::LAYOUT_SHIFT_CEILING`.

The accessibility suite also records a decision: a third-party rule can be nondeterministic, and a blocking gate cannot hold one. The axe rule `scrollable-region-focusable` is switched off in `apps/docs/tests/a11y.test.ts::AXE_OPTIONS`, and its criterion is covered by a probe that reads the geometry itself (`apps/docs/tests/a11y.test.ts::scrollableRegions`): an element in a page's rendered Markdown content that scrolls and whose content overflows it must carry a non-negative `tabindex` or contain a focusable element. The same file adds further probes of its own, which include one for a focused element whose top edge sits under a fixed or sticky element (`apps/docs/tests/a11y.test.ts::obscuredFocus`).
