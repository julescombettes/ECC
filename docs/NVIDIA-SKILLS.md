# NVIDIA Agent Skills in ECC

ECC vendors the official [NVIDIA Agent Skills](https://github.com/NVIDIA/skills)
catalog so the skills ship with the Claude Code plugin and persist across
sessions. The skills live under [`nvidia-skills/`](../nvidia-skills/) at the
repository root, one directory per skill.

## What was installed

- **Source:** `nvidia/skills` (<https://github.com/NVIDIA/skills>) — "Official,
  NVIDIA-verified Agent Skills for Claude Code, Codex, and other coding agents."
- **Command:** `npx skills add nvidia/skills --agent claude-code`
- **Count:** 366 skills, spanning product families such as cuOpt, cuDF,
  cuPyNumeric, DALI, DeepStream, DOCA, CUDA-Q, NeMo, Holoscan, and TAO.
- **CLI:** the [`skills`](https://github.com/vercel-labs/skills) tool, which
  auto-detected the Claude Code agent and installed non-interactively.

Each skill directory keeps its upstream files verbatim, including its
`skill.oms.sig` signature. The `skills` CLI also wrote
[`skills-lock.json`](../skills-lock.json) at the repository root, which records
every skill's source and `computedHash` for provenance.

## Licensing and attribution

NVIDIA dual-licenses the catalog:

- Apache License 2.0 — `nvidia-skills/LICENSE-APACHE`
- Creative Commons Attribution 4.0 International — `nvidia-skills/LICENSE-CC-BY-4.0`

The content is preserved byte-for-byte so the signatures remain verifiable.

## How the vendored tree integrates with ECC

`nvidia-skills/` is an isolated, third-party tree, so it is wired into ECC
without disturbing the curated `skills/` surface:

| Concern | Handling |
| --- | --- |
| Plugin loading | `.claude-plugin/plugin.json` lists `./nvidia-skills/` alongside `./skills/`. |
| Curated catalog counts | Unaffected — `scripts/ci/catalog.js` only counts `skills/*/SKILL.md`. |
| Skill validation | `scripts/ci/validate-skills.js` scopes `skills/`; the vendored tree is not held to ECC's frontmatter rules. |
| Markdown lint | `.markdownlintignore` excludes `nvidia-skills/`; third-party style is not enforced. |
| Unicode safety | `scripts/ci/check-unicode-safety.js` exempts the vendored tree's benign presentational emoji, but still scans it for invisible smuggling vectors. |

## Trust note

NVIDIA skills run with full agent permissions. They are NVIDIA-signed and
NVIDIA-verified, and ECC preserves them verbatim, but review a skill before you
rely on it, the same as any other third-party automation.

## Updating

Re-run the installer from the repository root (the CLI installs into
`.claude/skills/`, which ECC relocates to `nvidia-skills/`):

```bash
npx skills add nvidia/skills --agent claude-code --skill '*' --copy --yes
```

Move the refreshed skill directories into `nvidia-skills/`, keep the `LICENSE-*`
files and `README.md`, and commit the updated `skills-lock.json`.
