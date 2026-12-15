# Design and motion skills

This project now has **27 additional design and motion skills**, alongside the 91 ECC skills: **118 project-local skills total**. The new skills are installed in `.agents/skills/`, the shared workspace location supported by Codex and current Antigravity clients.

Use the [reusable project prompt](PROJECT_PROMPT.md) to select suitable skills, agents, and workflows for an implementation task. The [portable design-skills bundle](skills.md) contains the installed Markdown instructions, supporting Markdown references, source links and licenses in one file.

## Installed packs

| Requested capability | Installed skills | Official source |
| --- | --- | --- |
| GSAP Skills | `gsap-core`, `gsap-frameworks`, `gsap-performance`, `gsap-plugins`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-utils` | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) |
| Cinematic Scroll Storytelling | `cinematic-scroll-storytelling` | [MengTo/Skills](https://github.com/MengTo/Skills) |
| Animation Vocabulary and design engineering | `animation-vocabulary`, `emil-design-eng` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| Animation Review | `find-animation-opportunities`, `improve-animations`, `review-animations` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| HyperFrames | `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `remotion-to-hyperframes`, `reverse-any-video`, `slideshow`, `style-sampling` | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) |
| Taste | `design-taste-frontend` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) |
| GPT Taste and High-End Visual Design | `gpt-taste`, `high-end-visual-design` | [Leonxlnx/taste-skill-classics](https://github.com/Leonxlnx/taste-skill-classics) |
| Web image direction | `imagegen-frontend-web` | [Leonxlnx/imagegen-skills](https://github.com/Leonxlnx/imagegen-skills) |
| Reanimate | `reanimate` | [NiazMorshed2007/reanimate](https://github.com/NiazMorshed2007/reanimate) |

The unspecified Reddit pairing is represented here by the author's current Taste and web image-direction skills; the exact Reddit post was not supplied. Image-generation access itself comes from the host AI app or a separately configured service.

Skills will be available for discovery on the next turn; reopen the project/session if the host keeps a cached list. Ask in plain language, for example:

> Use emil-design-eng and the GSAP skills to polish the transitions in this component, then invoke review-animations by name to audit the result. Preserve the existing stack and reduced-motion behavior.

`gpt-taste`, `high-end-visual-design`, and `review-animations` are explicitly invoked skills in this source revision. Invoke the chosen skill by name when it fits; preserve its opt-in behavior. Choose a compatible visual direction rather than applying every style prescription together.

## Installed guidance versus runtime tools

These are project-local skill installations with supporting files, not marketplace registration of the OpenDesign application or a globally installed renderer. No changes were made to the game code, its dependencies, or its build system.

| Tool or capability | Current status / setup when needed |
| --- | --- |
| GSAP and Lenis | Instructions installed. Add the libraries to an implementation only when its requirements and project contract allow them. This game's contract currently requires no runtime dependencies. |
| Taste browser checks | Scripts and assets installed. Upstream requires Node 22+ and Chrome, Edge, or Chromium; Node 24 is present here. Run the supplied checks manually with an available browser. |
| HyperFrames rendering | Skills, references and launcher installed. The launcher downloads a compatible CLI on first use. Rendering needs FFmpeg/FFprobe; external media features may require a service account or credits. No render or service login was attempted. |
| Reanimate capture and comparison | Scripts and references installed. Upstream setup requires Bun and downloads Playwright Chromium, FFmpeg and other dependencies. Bun/FFmpeg were not found on this machine's PATH; setup has not been run. The upstream setup script uses Bash, so Windows may need a compatible shell. |
| Image generation | The web skill provides art direction and image prompts. Use the host's available image tool or configure a supported provider. Copying the skill does not transfer credentials or grant image-generation capability. |

Runtime setup belongs to the relevant media or tooling workspace. Run it when the requested task needs it, with required permissions, instead of changing the game's runtime to install agent tooling.

The upstream HyperFrames instructions include a usage-reporting command. This installation did not execute it. Treat reporting, uploads, account access and paid generation according to the user's authorized scope. Local skill installation alone does not authorize those actions.

## Portability and source preservation

For Codex or Antigravity, copy the selected `.agents/skills/<name>/` folders, including all supporting files and `UPSTREAM-LICENSE` / `UPSTREAM-NOTICE` files. Copy `docs/design/` for the guide, bundle, and prompt, and `.design-skills/` if you want source snapshots and verification metadata. Preserve any destination skills with the same name instead of overwriting them blindly.

The prompt adapts to the host's tools. Codex's `.codex/agents/*.toml` definitions still need conversion into the other host's native agent format; copying skills does not register those agents in Antigravity. Agents are optional when native delegation is unavailable.

`.design-skills/manifest.json` records each skill's official source, pinned commit, source path, installed file hashes, opt-in status, and adaptations. `.design-skills/source/` retains 2,033 downloaded source files and repository licenses. All upstream files were preserved. In the installed `design-taste-frontend/SKILL.md`, the client-specific shell hook frontmatter was removed for shared Codex/Antigravity use; its scripts remain available for manual checks. No hook was registered in a client configuration.

The skills bundle contains Markdown and licenses. Original folders are required for executable scripts and non-Markdown assets. When sharing, keep source licenses and the attribution metadata accompanying the supplied imagery and assets.

## Validation and reproduction

With Python 3.11 or newer:

```sh
python tools/verify-design-skills.py
python tools/verify-ecc.py
```

The design check verifies all 27 installed skills, their supporting files against recorded hashes and source copies, the intentional Taste adaptation, bundled licenses, and Markdown completeness. It does not execute upstream scripts or certify external integrations.

`tools/install-design-skills.py` implements discovery, source download and installation. It uses Codex's skill-installer helper for validated local copying, and rejects existing destination skills. `--discover` / `--prepare` record current upstream revisions; `--download` uses that staged inventory; `--install --installer PATH` installs the prepared source. The pinned installed sources and manifest are retained under `.design-skills/`; temporary discovery data is excluded from version control. Consult `--help` before reproducing in a fresh destination.
