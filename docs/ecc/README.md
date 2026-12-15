# ECC catalog installed in this project

All 157 entries linked by <https://ecc.tools/skills> are included: **91 skills, 18 agents, and 48 commands**. This snapshot uses upstream commit `4adeee6732a12d1540f49a4d50a38ce8c97f9a53`. The website's catalog is smaller than the current upstream repository; this installation follows the website's selection.

An additional 27 design and motion skills are documented separately in the [design-skills guide](../design/README.md), bringing the project-local skill total to 118. The original ECC catalog and bundles remain reproducible from their own manifest.

| Location | Purpose |
| --- | --- |
| `.agents/skills/<name>/` | Codex project skills, including supporting assets |
| `.codex/config.toml` and `.codex/agents/` | 18 Codex agent roles, named `ecc_<name>` with underscores |
| `.claude/skills/` | Claude Code copies of the same 91 skills |
| `.claude/agents/` | 18 original Claude Code agent definitions |
| `.claude/commands/` | 48 Claude Code slash commands |
| `.ecc/source/` | Original catalog files and supporting scripts, rules, hooks, contexts, MCP examples, workflows, schemas and configuration |
| `.ecc/manifest.json` | Source revisions, catalog inventory, relocated paths and SHA-256 hashes |
| `.ecc/catalog.html` | Downloaded catalog used for selection |

Skills are installed for discovery on the next turn. Agent configuration may require reopening the project/session depending on the client. Use a skill by name, such as `$coding-standards`. In Claude Code, commands use names such as `/plan`. In Codex, command files are reference workflows rather than native Claude slash commands. Ask Codex to follow a named command file or use the corresponding skill. Codex agent roles require a client that supports project agent configuration and trusted project configuration loading.

Codex roles retain each original agent's instruction body, with Claude-specific frontmatter removed. They inherit the current model, tools, and permissions. Original Claude tool names inside instruction bodies may need interpretation for the tools available in your client.

## Portable Markdown files

Each file contains full source documents, a contents list, source links, and the MIT license. Skill bundles also include supporting Markdown documents. The contents are enclosed in literal text blocks to preserve upstream frontmatter, headings, and code fences.

| File | Contents |
| --- | --- |
| [skills.md](skills.md) | 91 skills and their supporting Markdown: 109 documents |
| [agents.md](agents.md) | 18 agent prompts |
| [commands.md](commands.md) | 48 commands |
| [rules.md](rules.md) | 122 rule documents across upstream language/framework categories |
| [contexts.md](contexts.md) | 3 context documents |
| [hooks.md](hooks.md) | Hook documentation and JSON examples: 8 documents |
| [mcp-configs.md](mcp-configs.md) | MCP configuration example |
| [workflows.md](workflows.md) | Workflow documentation |

For reference use in another project, copy this `docs/ecc/` folder and ask the assistant to read the relevant entry. The Markdown bundles preserve guidance; executable scripts, binary assets and native skill discovery require the original directories. Keep the bundled license when sharing.

For an equivalent project installation, copy `.agents/skills/`, `.claude/`, `.ecc/`, and `docs/ecc/`. Copy `.codex/agents/` and merge the `[agents.ecc_*]` sections from `.codex/config.toml` into the target project's config. Preserve its existing configuration and instructions. Add the relevant pointers from this project's `AGENTS.md` and `CLAUDE.md` to the target project's existing instructions. Copy the verification script if desired. Hidden folders must be included by your file manager or archive tool.

## Source compatibility and optional integrations

Two entries have been removed from upstream `main`. Their last pre-removal versions are included with all supporting files:

- `claude-api`: commit `06f9eca8e26c3efb3d708f073b65e6cae25f070f`.
- `project-guidelines-example`: commit `2f0a40a63f0225b5bd225b9d8875f3b9e1d64128`. This is an upstream example for a different project; adapt it before using its project-specific advice.

Seven command names now point to maintained compatibility shims: `claw`, `e2e`, `eval`, `orchestrate`, `prompt-optimize`, `tdd`, and `verify`. Their upstream originals live under `legacy-command-shims/commands/`. The manifest and bundle source links record these paths.

Hooks, MCP servers, persistent learning, external model services, and dashboard integrations are included as source/reference files. They are **not enabled or connected** by this installation. Some skills need external programs, API credentials, services, or separate dependencies when invoked. Upstream scripts may assume a global Claude installation or an ECC checkout; review their paths for this project layout before running them. Supporting source is under `.ecc/source/`; no upstream install scripts or lifecycle hooks were executed, and no runtime dependencies were added to the game.

Language-specific rules are available on demand in `rules.md` and `.ecc/source/rules/`. Select rules appropriate to the target project.

## Verification and reproduction

With Python 3.11 or newer:

```sh
python tools/verify-ecc.py
```

The check verifies the catalog counts, every vendored file hash, installed skill and command copies, valid Codex TOML, and full document inclusion in all eight bundles. Client discovery and optional integrations require validation in their respective clients.

`tools/install-ecc.py` reproduces an initial installation into an empty destination layout using a clean local upstream checkout, the saved catalog HTML, the two recovered skill folders, and Codex's skill-installer helper. Run `python tools/install-ecc.py --help` for its arguments. It rejects existing destinations to protect local edits. It is not an in-place updater.

Upstream: <https://github.com/affaan-m/ECC>. The original MIT license is retained at `.ecc/source/LICENSE` and in every portable bundle.
