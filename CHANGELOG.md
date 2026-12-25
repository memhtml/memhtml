# Changelog

## [0.18.4](https://github.com/memhtml/memhtml/compare/memhtml-v0.18.3...memhtml-v0.18.4) (2026-12-25)


### Bug Fixes

* **deps:** bump ai to 7.1.4, the Bedrock provider to 5.0.160 and the AWS SDK pair to 3.1189.0 ([#482](https://github.com/memhtml/memhtml/issues/482)) ([697e6a7](https://github.com/memhtml/memhtml/commit/697e6a74a150b786379da3b752f44b30b49a8361))
* **deps:** bump node-html-parser to 9.0.21 ([#500](https://github.com/memhtml/memhtml/issues/500)) ([0d51760](https://github.com/memhtml/memhtml/commit/0d51760b91f5d9208c0a310ff885aada9abc6282))
* **deps:** move Effect to 4.2.1 ([#475](https://github.com/memhtml/memhtml/issues/475)) ([f47cf65](https://github.com/memhtml/memhtml/commit/f47cf65a7fd552523c6a39f36243936a9eb25acf))

## [0.18.3](https://github.com/memhtml/memhtml/compare/memhtml-v0.18.2...memhtml-v0.18.3) (2026-11-23)


### Bug Fixes

* **deps:** move Effect to 4.1.4 ([#416](https://github.com/memhtml/memhtml/issues/416)) ([0744b99](https://github.com/memhtml/memhtml/commit/0744b99e627f5023fd0585daa00a74e60a6ee335))
* **llm:** call OpenAI models on the Responses API through the LLM proxy ([#433](https://github.com/memhtml/memhtml/issues/433)) ([0c3bbb1](https://github.com/memhtml/memhtml/commit/0c3bbb15962c94389b64c27a2658ded80ebd6a88))

## [0.18.2](https://github.com/memhtml/memhtml/compare/memhtml-v0.18.1...memhtml-v0.18.2) (2026-11-11)


### Bug Fixes

* **deps:** bump node-html-parser to 9.0.7 ([#392](https://github.com/memhtml/memhtml/issues/392)) ([5452d2a](https://github.com/memhtml/memhtml/commit/5452d2a12e650703f93cdd714fbfbf550ff7cd1c))
* **deps:** bump parse5 to 8.1.1 ([#384](https://github.com/memhtml/memhtml/issues/384)) ([4d71154](https://github.com/memhtml/memhtml/commit/4d71154d4d513acf0afffb3a671db1a1024d4022))
* **deps:** move the Effect set to 4.1.2 ([#383](https://github.com/memhtml/memhtml/issues/383)) ([be62f01](https://github.com/memhtml/memhtml/commit/be62f014563d4655ff32888eefe8421059974e70))

## [0.18.1](https://github.com/memhtml/memhtml/compare/memhtml-v0.18.0...memhtml-v0.18.1) (2026-11-03)


### Bug Fixes

* **deps:** move the Effect set to 4.1.1 ([#372](https://github.com/memhtml/memhtml/issues/372)) ([a455f22](https://github.com/memhtml/memhtml/commit/a455f22e428da84a71b60fa80df9b32c143cae4e))

## [0.18.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.17.0...memhtml-v0.18.0) (2026-10-26)


### Features

* preview where a write will land and cut long filename slugs at a word boundary ([#340](https://github.com/memhtml/memhtml/issues/340)) ([a795862](https://github.com/memhtml/memhtml/commit/a795862db5a9258395dafe93cf73cc5ab09517c8))


### Bug Fixes

* **archive:** take the year's next generation slot, never a held one ([#341](https://github.com/memhtml/memhtml/issues/341)) ([3406f70](https://github.com/memhtml/memhtml/commit/3406f7089918528856905902284309cc11fc065d))
* **cli:** publish removes the listing of a directory with no record ([#334](https://github.com/memhtml/memhtml/issues/334)) ([7986c4f](https://github.com/memhtml/memhtml/commit/7986c4f43618499d3a0b1934ddab44971623f77e))
* **curator:** brief the moot detected tasks and archive them ([#332](https://github.com/memhtml/memhtml/issues/332)) ([09089ac](https://github.com/memhtml/memhtml/commit/09089acf27c8a2d8927bd02667ed4be503afe096))
* **deps:** move the Effect set to 4.0.6 ([#344](https://github.com/memhtml/memhtml/issues/344)) ([90ca051](https://github.com/memhtml/memhtml/commit/90ca051de823efc4f0b10c086b12f0618f479308))
* **html:** match links in every rel spelling the reader accepts ([#331](https://github.com/memhtml/memhtml/issues/331)) ([be09176](https://github.com/memhtml/memhtml/commit/be09176624389d2027a5becc809ecb1c3f3cf628))
* **mcp:** accept a singular path on memory_reinforce ([#335](https://github.com/memhtml/memhtml/issues/335)) ([587543e](https://github.com/memhtml/memhtml/commit/587543e48eac83bbe2f27eac6183ad664442f874))
* **session:** mark contradicts only where a frame-key rival disagrees ([#333](https://github.com/memhtml/memhtml/issues/333)) ([f86dde6](https://github.com/memhtml/memhtml/commit/f86dde62d50cecc8efff66d772c4cdb7253f683e))
* **session:** repoint inbound edges when an archive vacates a path ([#338](https://github.com/memhtml/memhtml/issues/338)) ([f196d59](https://github.com/memhtml/memhtml/commit/f196d592fba9bdb3f850ac086a65ed2978657157))
* **store:** answer expected git exits without an Error log ([#337](https://github.com/memhtml/memhtml/issues/337)) ([2735810](https://github.com/memhtml/memhtml/commit/273581067dce09c818eea822ac09087d87885249))
* **store:** refuse to archive a record that is already archived ([#336](https://github.com/memhtml/memhtml/issues/336)) ([3a332ca](https://github.com/memhtml/memhtml/commit/3a332cac6003c63583eed3da5ace7f18715265f0))
* **write:** refuse HTML block tags in a prose body instead of escaping them into the claim ([#339](https://github.com/memhtml/memhtml/issues/339)) ([8a5aa09](https://github.com/memhtml/memhtml/commit/8a5aa09865a817888f041270d8156fb3ad995b13))

## [0.17.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.16.2...memhtml-v0.17.0) (2026-10-23)


### Features

* **release:** publish and verify attested package assets ([#327](https://github.com/memhtml/memhtml/issues/327)) ([9df4e90](https://github.com/memhtml/memhtml/commit/9df4e9012ad1678879167e9b9e02f53c44538594))


### Bug Fixes

* **deps:** patch selector parsing in documentation styles ([#326](https://github.com/memhtml/memhtml/issues/326)) ([86e4a0a](https://github.com/memhtml/memhtml/commit/86e4a0a6e860a2c0e8c300d1c9ec70354a3370c9))

## [0.16.2](https://github.com/memhtml/memhtml/compare/memhtml-v0.16.1...memhtml-v0.16.2) (2026-10-23)


### Bug Fixes

* refuse script URL schemes, resolve exec --sha, and read module paths portably ([#317](https://github.com/memhtml/memhtml/issues/317)) ([bf242ed](https://github.com/memhtml/memhtml/commit/bf242ed1ea3ef71a13f6b1b0ba484fabfe5df3a6))

## [0.16.1](https://github.com/memhtml/memhtml/compare/memhtml-v0.16.0...memhtml-v0.16.1) (2026-10-21)


### Bug Fixes

* **cli:** refuse an integer flag whose value is not an integer as written ([#312](https://github.com/memhtml/memhtml/issues/312)) ([f938d80](https://github.com/memhtml/memhtml/commit/f938d8013d42dc7678cbf55f6167148d1935582f))
* **store:** make an interrupted git call wait for its child before finalizers run ([#216](https://github.com/memhtml/memhtml/issues/216)) ([ed1b826](https://github.com/memhtml/memhtml/commit/ed1b82601d60c6d295dd722fc6630de3fefca802))

## [0.16.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.15.2...memhtml-v0.16.0) (2026-10-18)


### ⚠ BREAKING CHANGES

* The six `memhtml sleep` commands (`sleep run`, `sleep resume`, `sleep review`, `sleep merge`, `sleep status`, `sleep plan`) and `memhtml apply --consolidate` are removed, and `memhtml curate run`, `memhtml curate collapse`, and `memhtml curate merge` replace them. MCP `memory_write_batch` no longer takes `consolidate`, `memory_status` no longer reports `last_sleep`, and the resource template `memhtml://sleep/{run-id}` is removed. The output fields `consolidated_into` and `superseded_path` on batch ops, the batch summary's `consolidated`, `lastSleep` on `memhtml status`, and `stuckSleepRuns` on `memhtml doctor` are removed. In a process whose environment sets `MEMHTML_SESSION`, the record-creating v1 doors (`write`, `apply`, `correct`, `task add`, and the MCP tools `memory_write`, `memory_write_batch`, and `memory_correct` when the MCP server carries the variable) refuse with `ERR_SESSION_BOUND` unless the store's `memhtml.config.json` sets `v1Doors` to `open`. When a head server runs for the store, MCP `memory_search` and `memory_recall` rank through it by default, with lexical and vector arms fused by RRF and recency as an exact-tie break, and no salience arm and no MMR diversification; `MEMHTML_MCP_HEAD=off` keeps them on the index.

### Features

* hold the corpus as an immutable head, write through sessions, and curate on a branch ([#287](https://github.com/memhtml/memhtml/issues/287)) ([946eed5](https://github.com/memhtml/memhtml/commit/946eed5f4339f1c474dc8322fbc10a5e638f98df))

## [0.15.2](https://github.com/memhtml/memhtml/compare/memhtml-v0.15.1...memhtml-v0.15.2) (2026-10-18)


### Bug Fixes

* remove the timing races behind three intermittently failing tests ([3b2a068](https://github.com/memhtml/memhtml/commit/3b2a068341425b289fb2ad17f183651865f17a76))
* remove the timing races behind three intermittently failing tests ([#214](https://github.com/memhtml/memhtml/issues/214)) ([3b2a068](https://github.com/memhtml/memhtml/commit/3b2a068341425b289fb2ad17f183651865f17a76))

## [0.15.1](https://github.com/memhtml/memhtml/compare/memhtml-v0.15.0...memhtml-v0.15.1) (2026-09-13)


### Bug Fixes

* **cli:** read the expected receipt version from the manifest instead of a literal ([#183](https://github.com/memhtml/memhtml/issues/183)) ([50a88ce](https://github.com/memhtml/memhtml/commit/50a88ceb34e8297669b7f20bcad3572d4a3f8c91))

## [0.15.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.14.0...memhtml-v0.15.0) (2026-09-13)


### Features

* **eval:** write-path acceptance arm for dedup-merge, with the root cause of the all-veto nights ([#179](https://github.com/memhtml/memhtml/issues/179)) ([33710d8](https://github.com/memhtml/memhtml/commit/33710d8812287133e37355a4f9e81211c278cc70))
* **eval:** write-path discrimination arm (labeled corpus, composed gate, F1 floor, freeze/replay) ([#168](https://github.com/memhtml/memhtml/issues/168)) ([9ad7240](https://github.com/memhtml/memhtml/commit/9ad7240f311a6de80de7dbcb6929409c9abd9dfa))
* **integrations:** wire Claude Code, Codex, Cursor, and OpenCode to a store in one command ([#182](https://github.com/memhtml/memhtml/issues/182)) ([9533d07](https://github.com/memhtml/memhtml/commit/9533d07dd0c771723551b4076a8a4dd3907d8192))


### Bug Fixes

* **domain,sleep:** numeric divergence on the gist only; role guard admits a repeated keeper ([#181](https://github.com/memhtml/memhtml/issues/181)) ([cde574a](https://github.com/memhtml/memhtml/commit/cde574aea436f5d815eec8608b49b7b3e0c6f879))
* **llm:** turn off Bedrock's implicit prompt-cache writes on the OpenAI dialect ([#180](https://github.com/memhtml/memhtml/issues/180)) ([5ac790c](https://github.com/memhtml/memhtml/commit/5ac790c7c415374a2c1601e2817818ece274f1ee))
* **sleep:** put HEAD back on the starting branch when a run fails ([#178](https://github.com/memhtml/memhtml/issues/178)) ([9db2d8c](https://github.com/memhtml/memhtml/commit/9db2d8c978407270196265e1d934f0642b107c7d))

## [0.14.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.13.0...memhtml-v0.14.0) (2026-09-05)


### Features

* **index:** keep vectors across a rebuild, add index embed, interlock rebuilds that cannot embed ([#151](https://github.com/memhtml/memhtml/issues/151)) ([b8abf16](https://github.com/memhtml/memhtml/commit/b8abf160bdf59c6c17f4ebd4d1fb5f3598a792cb)), closes [#142](https://github.com/memhtml/memhtml/issues/142)
* **search:** gate the vector arm on vector coverage and report it on status, doctor and sleep ([#148](https://github.com/memhtml/memhtml/issues/148)) ([68e1775](https://github.com/memhtml/memhtml/commit/68e1775860a17bacac3f45562d150ae3ef259670))


### Bug Fixes

* **cli:** pin test runs to a throwaway MEMHTML_ROOT and add MEMHTML_REFUSE_ENV_ROOT ([#152](https://github.com/memhtml/memhtml/issues/152)) ([f2ef54f](https://github.com/memhtml/memhtml/commit/f2ef54f34aa020cdf830e1d2b30f70d443c59dd6)), closes [#144](https://github.com/memhtml/memhtml/issues/144)
* **search:** read a query as any-of when no memory holds every word, keep quoted phrases adjacent ([#149](https://github.com/memhtml/memhtml/issues/149)) ([0a90fcd](https://github.com/memhtml/memhtml/commit/0a90fcd8bde6aa0d44909eb8954ca4c71b3fe410)), closes [#143](https://github.com/memhtml/memhtml/issues/143)
* **sleep:** project the merged commit into the index when sleep merge lands ([#153](https://github.com/memhtml/memhtml/issues/153)) ([2e8d2da](https://github.com/memhtml/memhtml/commit/2e8d2dae0c583be829f3567bbe64eeff0dcb7ac8))
* **sleep:** reap sleep_runs rows a killed run left running, and report them in doctor ([#147](https://github.com/memhtml/memhtml/issues/147)) ([10c3fbf](https://github.com/memhtml/memhtml/commit/10c3fbfd6e3c3000b68f4b791810f5847ac04075)), closes [#146](https://github.com/memhtml/memhtml/issues/146)

## [0.13.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.12.0...memhtml-v0.13.0) (2026-09-04)


### Features

* **cli:** per-command help, Markdown on a terminal and a cli.help envelope when piped ([59b1f31](https://github.com/memhtml/memhtml/commit/59b1f31176dde56d8c98bc6a4558e17709192490))
* **cli:** per-command help, Markdown on a terminal and a cli.help envelope when piped ([638589a](https://github.com/memhtml/memhtml/commit/638589a3af4d047b4f7f3fac4471c94161cdae0e)), closes [#133](https://github.com/memhtml/memhtml/issues/133)
* **index:** point an empty scope at its archived matches, and keep dated journals out of compress's archive ([30c114e](https://github.com/memhtml/memhtml/commit/30c114e519899d8704f198e848a5afd7cee96fbb))
* **index:** point an empty scope at its archived matches, and keep dated journals out of compress's archive ([5d7f30d](https://github.com/memhtml/memhtml/commit/5d7f30dd2fa4185ea3e37211b6876c8079ce2d65)), closes [#130](https://github.com/memhtml/memhtml/issues/130)
* **sleep:** keep below-floor commitments as reviewable ledger records, not only a count ([3796a17](https://github.com/memhtml/memhtml/commit/3796a173b69d758b508cb570c8a76aaa088ea0e5))
* **sleep:** keep below-floor commitments as reviewable ledger records, not only a count ([b88201e](https://github.com/memhtml/memhtml/commit/b88201e4ea1a65af093a6e312e1d34776563879b)), closes [#131](https://github.com/memhtml/memhtml/issues/131)


### Bug Fixes

* **index:** demote a negation-flipped twin below its agreeing twin between fusion and MMR ([b6ef61d](https://github.com/memhtml/memhtml/commit/b6ef61d7fc0674e9850cb367b73b783729f8f59f))
* **index:** demote a negation-flipped twin below its agreeing twin between fusion and MMR ([5c0afd1](https://github.com/memhtml/memhtml/commit/5c0afd1cb2db3fb37a5f488804b5297bffae9965)), closes [#132](https://github.com/memhtml/memhtml/issues/132)
* **index:** leave a flipped twin alone when fusion already ranks it below every agreeing copy ([f033ab8](https://github.com/memhtml/memhtml/commit/f033ab8dc97eebed1dab0084c47afa38b46fc4f3))

## [0.12.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.11.2...memhtml-v0.12.0) (2026-09-03)


### Features

* **consolidator:** run the agent as an in-process AI SDK tool loop, replacing eve ([0f9c5e2](https://github.com/memhtml/memhtml/commit/0f9c5e25ec2b689519dbbe15f2d66238b86bedaa))
* **consolidator:** run the agent as an in-process AI SDK tool loop, replacing eve ([40511b7](https://github.com/memhtml/memhtml/commit/40511b7174883d5c094fa27e436b3608aeb4ea70))

## [0.11.2](https://github.com/memhtml/memhtml/compare/memhtml-v0.11.1...memhtml-v0.11.2) (2026-09-03)


### Bug Fixes

* **consolidator:** bound every sandbox command and kill the whole eve process tree ([0416420](https://github.com/memhtml/memhtml/commit/04164205524484a7ff48add980888314bf172589))
* **consolidator:** bound every sandbox command and kill the whole eve process tree ([245f09f](https://github.com/memhtml/memhtml/commit/245f09f68d0801e9be815b647368bcee2e128955))
* **consolidator:** set the mounted read cap, or a large transcript reads as missing ([797f471](https://github.com/memhtml/memhtml/commit/797f47137d542d477f995d1eb4af4fec10d411e0))

## [0.11.1](https://github.com/memhtml/memhtml/compare/memhtml-v0.11.0...memhtml-v0.11.1) (2026-09-03)


### Bug Fixes

* **cli:** flush the envelope before exiting, so a pipe reader gets all of it ([069e8a8](https://github.com/memhtml/memhtml/commit/069e8a8b844e32707b0ff98637f5f828600f0fde)), closes [#117](https://github.com/memhtml/memhtml/issues/117)
* **cli:** flush the envelope before exiting; fix(smoke): kill eve's process group ([0f074aa](https://github.com/memhtml/memhtml/commit/0f074aaac56cefb0d156298d7940d1e16cbbc6e5))
* **smoke:** kill eve's process group so the built server does not outlive the run ([c907ddf](https://github.com/memhtml/memhtml/commit/c907ddfa4862e4a294ac69ae50e2eaf167e6a1da)), closes [#118](https://github.com/memhtml/memhtml/issues/118)

## [0.11.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.10.0...memhtml-v0.11.0) (2026-09-03)


### Features

* **cli:** extract entities on write by default, with GPT-5.6 Terra ([2bc94fe](https://github.com/memhtml/memhtml/commit/2bc94fe47f84c1b452d2b31758221e763a554a5f))
* **llm:** name proxied models by the LiteLLM convention, bedrock/&lt;id&gt;, by default ([e33d20c](https://github.com/memhtml/memhtml/commit/e33d20c92264cfb68b25906509906088e943645e))
* **llm:** route every model call through an OpenAI/Anthropic-compatible LLM proxy when MEMHTML_LLM_BASE_URL is set ([040401c](https://github.com/memhtml/memhtml/commit/040401cf43f904ce5a5013461d9b81c86d557f4b))


### Bug Fixes

* **consolidator:** cap each model call's output tokens and report an unsettled turn by what stopped it; feat(llm): LLM proxy support and a 64K default budget ([256866a](https://github.com/memhtml/memhtml/commit/256866ad2685be274b19c1924d8039369d52c262))
* **consolidator:** cap the output tokens of each model call, and fail an unsettled turn by name ([400f7dc](https://github.com/memhtml/memhtml/commit/400f7dcb80a120981f41daf1645a4df07826620f))
* **consolidator:** keep the agent's imports out of the bundled workspace packages ([57831f8](https://github.com/memhtml/memhtml/commit/57831f803bab6d1b17089b45ba11fb84a6e3aa09))
* **consolidator:** treat a waiting turn as a failure only when it produced no payload ([ca142ab](https://github.com/memhtml/memhtml/commit/ca142ab40e7d521d8346628fb482828493d4adea))
* **llm:** default every model call's output budget to 64,000 tokens ([121b88d](https://github.com/memhtml/memhtml/commit/121b88d83a934f30efc54ed3c05355b35779ee5a))
* **llm:** strip a proxy origin's trailing slashes with a loop, not a backtracking regex ([9219796](https://github.com/memhtml/memhtml/commit/9219796acef9e5ba68e313409b03c8ba785022aa))

## [0.10.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.9.1...memhtml-v0.10.0) (2026-09-01)


### Features

* **sleep:** merge a provably disjoint main advance instead of refusing ([#112](https://github.com/memhtml/memhtml/issues/112)) ([6799f03](https://github.com/memhtml/memhtml/commit/6799f03fb734e70ae9341f487afd9ac28c2c9181)), closes [#108](https://github.com/memhtml/memhtml/issues/108)
* **write:** embedding-proximity near-duplicate check at write time ([#103](https://github.com/memhtml/memhtml/issues/103)) ([540a969](https://github.com/memhtml/memhtml/commit/540a9695910a3c7ecf7b904094906d364fa985a5))
* **write:** report embedding near-duplicates at write time behind an opt-in flag ([#103](https://github.com/memhtml/memhtml/issues/103)) ([5bc07ae](https://github.com/memhtml/memhtml/commit/5bc07ae1173661682912d0a14a8523f587d29302))


### Bug Fixes

* **consolidator:** abandoned turns stay dead and eve children die with their parent ([f80ca85](https://github.com/memhtml/memhtml/commit/f80ca852357ab2644d92b3c80adcab77ad2ec0f1))
* **consolidator:** cancel timed-out turns, disable boot recovery of abandoned runs, and tether eve children to their parent ([7327d9a](https://github.com/memhtml/memhtml/commit/7327d9a254934d813cdd5ca7149d11d08291dce1))
* **consolidator:** watermark barren-but-read sessions from the receipt ([#109](https://github.com/memhtml/memhtml/issues/109)) ([5d864b9](https://github.com/memhtml/memhtml/commit/5d864b9e0db35f851cbcf1ff424dc517fb550c54))
* **sleep:** refresh base_sha, branch, and started_at in recordRun's upsert ([#111](https://github.com/memhtml/memhtml/issues/111)) ([e354c7d](https://github.com/memhtml/memhtml/commit/e354c7d90a355161dc47dd71d4edbfc9e26b259d)), closes [#110](https://github.com/memhtml/memhtml/issues/110)
* **store:** pin git's repo selection to -C against hook-exported GIT_DIR ([b04157e](https://github.com/memhtml/memhtml/commit/b04157e306b077d45d7508262f70d667de662504))
* **write:** keep the sleep metaphor honest and extend the cross-door censuses ([110a3b6](https://github.com/memhtml/memhtml/commit/110a3b63b37b18cd2ce1aaf7850adf241b8af24b))

## [0.9.1](https://github.com/memhtml/memhtml/compare/memhtml-v0.9.0...memhtml-v0.9.1) (2026-09-01)


### Bug Fixes

* **consolidator:** scale the turn budget with the batch and widen the token TTL ([#99](https://github.com/memhtml/memhtml/issues/99)) ([#101](https://github.com/memhtml/memhtml/issues/101)) ([44b3c9d](https://github.com/memhtml/memhtml/commit/44b3c9d0a68e17ce64d654f1971f6371ee82bd37))
* **sleep:** carry existing details folds forward on arc update ([62c9901](https://github.com/memhtml/memhtml/commit/62c99013a26aa13193c234291312fbb13a912dee))

## [0.9.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.8.0...memhtml-v0.9.0) (2026-08-29)


### Features

* **cli:** admit `arc` on the operator write surface ([309871c](https://github.com/memhtml/memhtml/commit/309871c57776aad1af27264e9c3c741ef91b8ac2)), closes [#88](https://github.com/memhtml/memhtml/issues/88)


### Bug Fixes

* **scripts:** accept npm 12's object-shaped pack --json report ([85740ef](https://github.com/memhtml/memhtml/commit/85740ef0ca8ba8fffc2e66a3a12190eee27fa7a8))
* **sleep:** offer this run's minted directories to every later placement batch ([31924bb](https://github.com/memhtml/memhtml/commit/31924bbe5dd55a30f7f8f65b99c9e5a18ef08842)), closes [#82](https://github.com/memhtml/memhtml/issues/82)
* **sleep:** pin the file a link authored this run points at (issue [#83](https://github.com/memhtml/memhtml/issues/83)) ([ede85b9](https://github.com/memhtml/memhtml/commit/ede85b989449797658b622b78a522db4eb29c92f))

## [0.8.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.7.2...memhtml-v0.8.0) (2026-08-27)


### Features

* **telemetry:** opt-in OTLP trace exporter gated on OTEL_EXPORTER_OTLP_ENDPOINT ([be0dd7e](https://github.com/memhtml/memhtml/commit/be0dd7e5df3b481a9b92f55c4beea6972f63c16e))
* **telemetry:** opt-in OTLP trace exporter gated on OTEL_EXPORTER_OTLP_ENDPOINT ([3876725](https://github.com/memhtml/memhtml/commit/38767253f4ca3acc7a9b8c40b59942555d103381)), closes [#85](https://github.com/memhtml/memhtml/issues/85)


### Bug Fixes

* **telemetry:** trim trailing slashes with a scan, not a repetition regex ([b4c8563](https://github.com/memhtml/memhtml/commit/b4c85634a98397a36f0cfb776040dbc13b837d95)), closes [#85](https://github.com/memhtml/memhtml/issues/85)

## [0.7.2](https://github.com/memhtml/memhtml/compare/memhtml-v0.7.1...memhtml-v0.7.2) (2026-08-26)


### Bug Fixes

* **sleep:** scope placement's this-run guard to the phases that decide ([5f78dde](https://github.com/memhtml/memhtml/commit/5f78ddeb4000d9286a97654dd161a847eb313f75)), closes [#81](https://github.com/memhtml/memhtml/issues/81)

## [0.7.1](https://github.com/memhtml/memhtml/compare/memhtml-v0.7.0...memhtml-v0.7.1) (2026-08-26)


### Bug Fixes

* **html:** stop the aside/gist property failing on chance substrings ([c66b25b](https://github.com/memhtml/memhtml/commit/c66b25b9ba805c3be7ddc17522305b0be875a42e))
* **html:** stop the aside/gist property failing on chance substrings ([665b1fd](https://github.com/memhtml/memhtml/commit/665b1fd1873c255a82e860802e9aabcd98d03d3d))

## [0.7.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.6.0...memhtml-v0.7.0) (2026-08-26)


### ⚠ BREAKING CHANGES

* **cli:** three observable changes to the command surface. The global `--json` flag is removed — it was parsed, advertised and read by nothing, because the typed envelope is the only output — and because flags are now validated per command, passing it exits 2 rather than being ignored; drop it. A boolean flag no longer takes a space-separated value, so `--embed false` and the same spelling for `--detected`, `--fix`, `--check`, `--deep`, `--diff` and `--dry-run` exit 2; use `--embed=false` or `--no-embed`. And `memhtml sleep run` exits 1 when any phase failed, where it exited 0; a caller that treated exit 0 as success was reading an aborted run as a successful one. The envelope is unchanged in all three cases.
* **store:** a write naming an explicit `path` that already holds a memory now fails with `ERR_WRITE_CONFLICT` instead of replacing that memory. This reaches `memhtml write --path`, `memhtml apply`, and the MCP `memory_write` and `memory_write_batch` tools. The single exemption is `memhtml correct`, whose target is the file it is correcting. To replace a memory's content, use `memhtml correct <path>`; to add a new one, omit `--path` and let the store derive it. Callers relying on the old behaviour were relying on silent data loss, since the store's core invariant is that nothing is ever deleted.

### Features

* **cli:** doctor reports entity references written without a type ([5feed66](https://github.com/memhtml/memhtml/commit/5feed66d60509775cb8b1273f51143879d8eddae))
* **cli:** report per-entity last activity, as a report and never a signal ([638a263](https://github.com/memhtml/memhtml/commit/638a2630513875d8b818cddbfa9c04d95a397332))
* **cli:** resolve a moved citation forward, and pin one at a commit ([113e0a2](https://github.com/memhtml/memhtml/commit/113e0a2fe9f5a2dbfdcf9d4f92281dfb872d0cfe))
* **consolidator:** emit each candidate entity as a type and a name ([080c7c7](https://github.com/memhtml/memhtml/commit/080c7c7663b6fb3275ecfef7ed9eb5ebfb9e8206))
* **consolidator:** watermark over the sessions the agent reports reading ([f49b7e6](https://github.com/memhtml/memhtml/commit/f49b7e6abe2a72690214cb61bf7ee4003b7610b6))
* **index:** scope retrieval and listing by authored `<dl>` facets ([d73f537](https://github.com/memhtml/memhtml/commit/d73f537ec546af3ede7d6f2502a99ee8953dc30d))
* **sleep:** answer whether a run would change anything, without running one ([e06db04](https://github.com/memhtml/memhtml/commit/e06db047db588cdfc7cc7bd11755dab2aeb38158))
* **sleep:** stamp the origin session on a single-session consolidated memory ([bf9d573](https://github.com/memhtml/memhtml/commit/bf9d573418a67e5859cbe9e18479250a27a7c55e))
* **sleep:** write a consolidated entity with the corpus's own spelling ([6fdd001](https://github.com/memhtml/memhtml/commit/6fdd0017f25b26754f1e789776a94fff0b29735a))
* **store:** refuse an unusable explicit path when a caller asks for strict placement ([4e5afdb](https://github.com/memhtml/memhtml/commit/4e5afdb46ff13a67897a94dbb987e2bda58f3007))
* the consumer extension surface, and the entity path that made it reachable ([58221a7](https://github.com/memhtml/memhtml/commit/58221a7c2963200e0a38e201670a18c3377f6e28))


### Bug Fixes

* **cli:** fold the entity type the activity report scopes on ([afa026a](https://github.com/memhtml/memhtml/commit/afa026aedc85e4cf8f1245edd4925b575c956fe6))
* **cli:** parse against the flag table, and validate flags per command ([043d0eb](https://github.com/memhtml/memhtml/commit/043d0ebe48046ceeece2c934851082e7533ca763))
* **cli:** point a dead-ended path at the walk that repairs it ([360f106](https://github.com/memhtml/memhtml/commit/360f1066788b4055bf5de39117216ab48c3dfa38))
* **consolidator:** build the agent where it will be served ([f54879e](https://github.com/memhtml/memhtml/commit/f54879ecf363a7d55b6c8b29669d57e59100bfec))
* **consolidator:** measure the watermark's citations over the advancing set ([ee7099e](https://github.com/memhtml/memhtml/commit/ee7099e56e29caba4c763bde803a4e939bfcf2f2))
* **consolidator:** offer a barren answer the decoder accepts ([e18d7c5](https://github.com/memhtml/memhtml/commit/e18d7c537d19b933ff4eebed6678f685bdc2e232))
* **consolidator:** validate that the server answering is eve, and cap what it can lose ([c64433e](https://github.com/memhtml/memhtml/commit/c64433ed4c20ad784610d62d678f83b5431dba45))
* **domain:** remove withCollisionOrdinal's fixed points and make cosine total ([444ebe6](https://github.com/memhtml/memhtml/commit/444ebe6b17032c0ec812a50b64076c91621723eb))
* **html:** make the datetime grammar match the string comparison it feeds ([1994ef1](https://github.com/memhtml/memhtml/commit/1994ef1a36a45352415ed4097defe7c1ba46fda5))
* **index:** drop the predicate that made both edge indexes unusable by the graph walk ([601ea60](https://github.com/memhtml/memhtml/commit/601ea6006623b58a5f0f12af3ee785949edeecf4))
* **index:** find an entity regardless of how its name is capitalized ([6e5b4fa](https://github.com/memhtml/memhtml/commit/6e5b4fa2adf3c98e78d6a18201936790229ffa44))
* **index:** probe the edge index when a search hit reports what superseded it ([51cc2fe](https://github.com/memhtml/memhtml/commit/51cc2fef995b3729b07e109b8f9902f196e1ce82))
* **index:** propagate renames and make an interrupted rebuild detectable ([077ba71](https://github.com/memhtml/memhtml/commit/077ba7100270e8f6f4aeec2d62e9437cc076c43b))
* **llm:** bound a hung Bedrock socket without capping a legitimate answer ([0606f2d](https://github.com/memhtml/memhtml/commit/0606f2d95b63a610b687e7c620d04cd6ada6f4d0))
* **mcp:** resolve multi-segment resource paths and stop leaking absolute paths ([38580fd](https://github.com/memhtml/memhtml/commit/38580fd4123ab8188b297a55d9035760e9bbe8f0))
* **mcp:** withhold a pinned citation for a path its commit does not hold ([53e37dc](https://github.com/memhtml/memhtml/commit/53e37dc02dc00f58f5b4a2457cb25eef369ad74e))
* **sleep:** canonicalize a consolidated entity's name, never its type ([7de5cf1](https://github.com/memhtml/memhtml/commit/7de5cf175a9b210b7d42b451fc18254310cb0124))
* **sleep:** contain a consolidated memory's origin session by the run's batch ([95c4a33](https://github.com/memhtml/memhtml/commit/95c4a337d4eed2f7406156fb94727ac8cbbd662c))
* **sleep:** make the abort real, and stop a failed phase contaminating a later one ([03ab20b](https://github.com/memhtml/memhtml/commit/03ab20b90d6997880a6c7d39d078114f4d6bcda8))
* **sleep:** weigh the plan's counts against the commit they describe ([c202dce](https://github.com/memhtml/memhtml/commit/c202dcedcdd86b6290adc21c41d2aa966c2a74a7))
* **store:** refuse a blank explicit path under strict placement ([4cdaf18](https://github.com/memhtml/memhtml/commit/4cdaf187ca1f75b420aea76b5926ff310d65450c))
* **store:** refuse an explicit path that is taken, and compensate a failed commit ([86acbd3](https://github.com/memhtml/memhtml/commit/86acbd313c2c463e7eaaab20db30f4fca6880e17))
* the v0.6.0 tech-debt sprint ([e679b12](https://github.com/memhtml/memhtml/commit/e679b1257ebba4a87a364933df03efcfeb48e4e7))
* **traces:** a failed transcript read no longer advances the watermark ([f77fedc](https://github.com/memhtml/memhtml/commit/f77fedc444b37ca505a163016bf7d63b476ff89c))

## [0.6.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.5.1...memhtml-v0.6.0) (2026-08-24)


### Features

* **cli:** --deep and --max-llm-calls on sleep run ([702d029](https://github.com/memhtml/memhtml/commit/702d029c8febfabaaf5c282ec8c6671449bf4c1c)), closes [#63](https://github.com/memhtml/memhtml/issues/63)
* **sleep:** deep-sleep cycle — memhtml sleep run --deep ([673e921](https://github.com/memhtml/memhtml/commit/673e921ce1708b2ac8cc5caa6af22f39b1addf18))
* **sleep:** deep-sleep cycle — reach the inbox tail the community gate excludes ([6c0a4d0](https://github.com/memhtml/memhtml/commit/6c0a4d0f808771e173711f02061bfe93f4ff398c)), closes [#63](https://github.com/memhtml/memhtml/issues/63)

## [0.5.1](https://github.com/memhtml/memhtml/compare/memhtml-v0.5.0...memhtml-v0.5.1) (2026-08-23)


### Bug Fixes

* **sleep:** count unresolved model-named keys in the four sibling phases and hold their sweeps back ([7d238ea](https://github.com/memhtml/memhtml/commit/7d238eacf1cd8d1e807c985999c2e36f11bb041a))
* **sleep:** count unresolved model-named keys in the four sibling phases and hold their sweeps back ([bb32af7](https://github.com/memhtml/memhtml/commit/bb32af77ce09c004e98267509e2efbcb3412046e))
* **sleep:** partition compress's skipped count into failed and refused, and log each refusal ([c6dcfea](https://github.com/memhtml/memhtml/commit/c6dcfea272e4be3735ea790ef6f721c9054c67da))
* **sleep:** partition compress's skipped count into failed and refused, and log each refusal ([4a134d7](https://github.com/memhtml/memhtml/commit/4a134d7925126e26c84f1238b5a5a71dd8af3dd1))
* **sleep:** resolve the label-prefixed member-key spelling the batch prompt displays ([9de2b3b](https://github.com/memhtml/memhtml/commit/9de2b3b12be23950862b9078141705c14a63a0ac))
* **sleep:** resolve the label-prefixed member-key spelling the batch prompt displays ([1ec5a32](https://github.com/memhtml/memhtml/commit/1ec5a3275a77597121f20d35089892ac8247443c))

## [0.5.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.4.0...memhtml-v0.5.0) (2026-08-23)


### Features

* **llm:** route structured sleep phases through gpt-5.6-sol strict json_schema ([#55](https://github.com/memhtml/memhtml/issues/55)) ([1dcd320](https://github.com/memhtml/memhtml/commit/1dcd32012941c82aec9d92b72fbc26d129063241))


### Bug Fixes

* **llm:** unwrap one level of JSON-string double-encoding in decodeToolInput ([#54](https://github.com/memhtml/memhtml/issues/54)) ([d17ef98](https://github.com/memhtml/memhtml/commit/d17ef983b0eb03df50b543ca47303d7d6970a88c)), closes [#53](https://github.com/memhtml/memhtml/issues/53)

## [0.4.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.3.0...memhtml-v0.4.0) (2026-08-20)


### Features

* **sleep:** task detection — mint task files from evidence the store already sees ([#48](https://github.com/memhtml/memhtml/issues/48)) ([d647119](https://github.com/memhtml/memhtml/commit/d6471198952c3ae1ac3c1c443dfd96d6309d89cf))


### Bug Fixes

* **consolidator:** verify cited quotes against the transcript, decoded arm included ([#52](https://github.com/memhtml/memhtml/issues/52)) ([6547d9c](https://github.com/memhtml/memhtml/commit/6547d9c17fe1a1ffa8d9e12dcc20d9344986b79d))

## [0.3.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.2.5...memhtml-v0.3.0) (2026-08-19)


### Features

* **sleep:** cluster→batch→structured-list resolution for entity resolution, dedup, and edge typing ([#45](https://github.com/memhtml/memhtml/issues/45)) ([802679f](https://github.com/memhtml/memhtml/commit/802679f45c4fd2942c9b30533559556bdc2803ab))

## [0.2.5](https://github.com/memhtml/memhtml/compare/memhtml-v0.2.4...memhtml-v0.2.5) (2026-08-19)


### Bug Fixes

* **sleep:** rank pair candidates in a decode-once kernel, not an n×n UDF self-join ([e3d5a87](https://github.com/memhtml/memhtml/commit/e3d5a87927d814b81028a7ef0f03d701a30b9f3c))
* **sleep:** rank pair candidates in a decode-once kernel, not an n×n UDF self-join ([98af023](https://github.com/memhtml/memhtml/commit/98af0239c5fee525751a974b7d6aedb51fb5ff14)), closes [#40](https://github.com/memhtml/memhtml/issues/40)

## [0.2.4](https://github.com/memhtml/memhtml/compare/memhtml-v0.2.3...memhtml-v0.2.4) (2026-08-18)


### Bug Fixes

* **mcp:** pin @effect/platform-node-shared into the published Effect set ([f621f69](https://github.com/memhtml/memhtml/commit/f621f6974f4fd35303ef47afa754c026c4ccc61c))

## [0.2.3](https://github.com/memhtml/memhtml/compare/memhtml-v0.2.2...memhtml-v0.2.3) (2026-08-18)


### Bug Fixes

* **docs:** centre the title block's lines on the column, not the prose measure ([bc3220d](https://github.com/memhtml/memhtml/commit/bc3220de5f37d50459c539bc3932f1ba1bdb82f0))
* **docs:** let the title block's lines centre on the column, not the measure ([cd9be5c](https://github.com/memhtml/memhtml/commit/cd9be5c73845aea68675f3684e97bd72b4d7cc32))
* spell the system's own strings in US English ([5323446](https://github.com/memhtml/memhtml/commit/5323446fd86973920ee686b679fa59f5a6e86ad2))

## [0.2.2](https://github.com/memhtml/memhtml/compare/memhtml-v0.2.1...memhtml-v0.2.2) (2026-08-18)


### Bug Fixes

* **ci:** make a betterleaks no-op fail loudly instead of passing green ([ddd0e69](https://github.com/memhtml/memhtml/commit/ddd0e6901dbe0f95987c6475785e0906bcf89761))
* **contracts:** drop a quadratic regex whose safety depended on statement order ([ba2267f](https://github.com/memhtml/memhtml/commit/ba2267ff69943121ac532d9c7f06c7169c5ab984))
* **contracts:** drop a quadratic regex whose safety depended on statement order ([1296e77](https://github.com/memhtml/memhtml/commit/1296e775110ba195cec5182f282318f11717b50e))

## [0.2.1](https://github.com/memhtml/memhtml/compare/memhtml-v0.2.0...memhtml-v0.2.1) (2026-08-17)


### Bug Fixes

* **ci:** give the publish job its toolchain, and make a failed publish retryable ([e80b70a](https://github.com/memhtml/memhtml/commit/e80b70a7ec98a66c6235d418b9fabc399668388a))
* **ci:** give the publish job its toolchain, and make a failed publish retryable ([edb83f7](https://github.com/memhtml/memhtml/commit/edb83f75d9291a44448d80dc490a2fb29f6bdea2))

## [0.2.0](https://github.com/memhtml/memhtml/compare/memhtml-v0.1.0...memhtml-v0.2.0) (2026-08-17)


### Features

* **release:** assemble the workspace into one publishable `memhtml` ([344480b](https://github.com/memhtml/memhtml/commit/344480b4290d5b74db087d99a35e911a5dc5881f))
* **release:** make the twelve private, and gate the artifact by installing it ([215851c](https://github.com/memhtml/memhtml/commit/215851c8ea9e7b88f05f7e4b2649ab6e96e34a8c))
* **release:** publish one `memhtml` package, bundled with tsdown and gated by installing it ([f859d16](https://github.com/memhtml/memhtml/commit/f859d1697867c7aaca4763193ec50d23d7625212))
* **release:** publish the twelve packages to npm on merge to main ([6eb5f2b](https://github.com/memhtml/memhtml/commit/6eb5f2b4159428a4a673748db833c4e5bf78e330))
* **release:** publish the twelve packages to npm on merge to main ([2a044a2](https://github.com/memhtml/memhtml/commit/2a044a26e973065f8d2fa39d39cd5bcb5e5ef11a))
* **security:** supply-chain hardening — scorecard, SBOM, trivy, dependabot, badges ([90e5cc1](https://github.com/memhtml/memhtml/commit/90e5cc1c50e47398e6085cbf5758f9c2ae701f85))
* **security:** supply-chain hardening — scorecard, SBOM, trivy, dependabot, badges ([0fc8188](https://github.com/memhtml/memhtml/commit/0fc8188400eee14987d833bbabaa52b47cb82098))


### Bug Fixes

* **consolidator:** spawn eve through node, so a published install needs no pnpm ([5f66aed](https://github.com/memhtml/memhtml/commit/5f66aed15809a08a1a7016715de6f7460a1a1c82))
* **contracts:** keep two collision ordinals from naming one file at the length cap ([9e20005](https://github.com/memhtml/memhtml/commit/9e20005ce13081763a2ea9c6bb7be83a1aa76a96))
* **contracts:** keep two collision ordinals from naming one file at the length cap ([c470b9c](https://github.com/memhtml/memhtml/commit/c470b9ceb58ee9ac959e7a781c3576e7178e66a5))
* **docs:** declare the one layout shift this site ships, and gate every other one ([c0b4815](https://github.com/memhtml/memhtml/commit/c0b481540086766235643845567555d710522db6))
* **docs:** gate layout stability where the viewport cannot move under the measurement ([b963758](https://github.com/memhtml/memhtml/commit/b9637586510bc7297022347f6addd8d687cd96b5))
* **docs:** gate layout stability where the viewport cannot move under the measurement ([4973615](https://github.com/memhtml/memhtml/commit/4973615b971a118136a296d5ace098c6373166ef))
* **exec:** report a sandbox bridge fault as the runtime's failure, and re-run ([c2369b3](https://github.com/memhtml/memhtml/commit/c2369b3c71189a37c7a09917da51e7c1f494b726))
* **exec:** report a sandbox bridge fault as the runtime's failure, and re-run ([c993f64](https://github.com/memhtml/memhtml/commit/c993f649bab5cfc5869bd4eb8d524f57a564f0bc))
* **index:** persist embedMissing progress per slice, so a throttled pass is resumable ([f9b4ab6](https://github.com/memhtml/memhtml/commit/f9b4ab64c03015e743e8869da7f2ab17a4a7dbdc))
* **index:** persist embedMissing progress per slice, so a throttled pass is resumable ([c2391e1](https://github.com/memhtml/memhtml/commit/c2391e195af6123b921b128a2394d8ae58d336e2))
* **release:** carry guest/ and the consolidator's src/ into the published tarballs ([1022be0](https://github.com/memhtml/memhtml/commit/1022be0027a58c4aab76acfb4050ce339b9b19de))
* **release:** stop suppressing provenance, and bootstrap interactively rather than with a token ([a798967](https://github.com/memhtml/memhtml/commit/a79896752378e7fe0d056dfae2ee7f1839bac960))
* **release:** supply a git identity to the smoke tier, and document why one is needed ([47553d5](https://github.com/memhtml/memhtml/commit/47553d5294f7037a0264c44b9064e9ea51bf139a))
* **security:** resolve the first scan's findings, and set a 72-hour cooldown ([28207f1](https://github.com/memhtml/memhtml/commit/28207f1c9d50687d1153d5e04c525ef0ae66f54b))
* **store:** stop git's background maintenance in fixture repos, so teardown cannot race it ([6c80f19](https://github.com/memhtml/memhtml/commit/6c80f196fcf5aab4002cdfbf8343533388efaacc))
* **store:** stop git's background maintenance in fixture repos, so teardown cannot race it ([4fa54e6](https://github.com/memhtml/memhtml/commit/4fa54e6b154fbd5143b70ce7ba26f8ff7671e535))
