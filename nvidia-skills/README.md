# NVIDIA Agent Skills (vendored)

This directory contains the **NVIDIA-verified Agent Skills** catalog, vendored
into ECC so the skills ship with the plugin and persist across sessions.

- **Source:** <https://github.com/NVIDIA/skills>
- **Installed with:** `npx skills add nvidia/skills --agent claude-code`
- **Skills:** 366 (one directory each, with a `SKILL.md`)
- **Integrity:** each skill keeps its upstream `skill.oms.sig` signature, and its
  `computedHash` is recorded in the repo-root `skills-lock.json`.

## Licensing

NVIDIA publishes these skills under a dual license:

- Apache License 2.0 — see [`LICENSE-APACHE`](./LICENSE-APACHE)
- Creative Commons Attribution 4.0 — see [`LICENSE-CC-BY-4.0`](./LICENSE-CC-BY-4.0)

Content is preserved verbatim so the signatures remain valid.

See [`docs/NVIDIA-SKILLS.md`](../docs/NVIDIA-SKILLS.md) for how this tree
integrates with ECC's plugin manifest and CI.
