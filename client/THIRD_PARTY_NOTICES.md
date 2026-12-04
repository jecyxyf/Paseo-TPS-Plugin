# Third-Party Notices

This plugin is licensed under the MIT License (see [LICENSE](../LICENSE)).

## Referenced Specifications & Open-Source Work

1. **Orca Plugin API & Host Conventions**
   - Project: [stablyai/orca](https://github.com/stablyai/orca)
   - License: MIT License (Copyright (c) 2026 Lovecast Inc.)

2. **CC Switch Usage & Speed Calculation Specification**
   - Project: [farion1231/cc-switch](https://github.com/farion1231/cc-switch)
   - License: MIT License
   - Scope: Per-request latency & TTFT estimation rules, anti-noise output token thresholds (`>= 200` session-log / `>= 100` proxy), Codex `RequestTimer` boundary semantics, OpenCode `time.streamed` latency priority, Claude `parentUuid` chain traversal, and cross-source `±600s` proxy deduplication semantics reimplemented independently in clean JavaScript (`ESM`) with zero external npm dependencies.
   - The local collector also references the CC Switch 4.0.39 session usage fields. See [the upstream license](../server/orca/CC-Switch-LICENSE).

3. **Orca TPS Plugin**
   - Project: [jecyxyf/Orca-TPS-Plugin](https://github.com/jecyxyf/Orca-TPS-Plugin)
   - Scope: Panel HTML, styles and animations, provider icons, translations, local log parsing, and usage aggregation.
   - Panel and assets: [v1.6.8](https://github.com/jecyxyf/Orca-TPS-Plugin/tree/v1.6.8).
   - License: [MIT](../server/orca/LICENSE)
   - Language menu flag images: [Flagpedia](https://flagpedia.net/)

4. **Paseo**
   - The TPS panel logo is based on the [Paseo application icon](https://github.com/getpaseo/paseo).
