# Reusable project prompt for Codex, Antigravity, or another coding agent

Copy the following prompt and replace the task placeholder. It selects installed guidance; it does not assume every AI client has the same tools or native agent format.

```text
Work on this task: [DESCRIBE WHAT YOU WANT CREATED OR MODIFIED].

Use the current AI environment's available tools, installed skills, specialist agents, and workflows.

Read the project's instructions and inspect the relevant files first. Preserve its architecture, conventions, content, and existing behavior unless the task requires changing them. Explicit user instructions and project requirements take precedence over third-party skill defaults.

Discover and select resources suited to the task:
- Project instructions: AGENTS.md, GEMINI.md, or the environment's equivalent.
- Skills: .agents/skills/ and other supported installed locations.
- Agents: native definitions registered in this environment.
- Workflows: installed commands and docs/ecc/commands.md.
- Catalog guides: docs/ecc/README.md and docs/design/README.md.

Briefly state your selections. Read individual entries as needed. Treat documented commands as workflows when native invocation is unavailable. Verify that named agents exist before delegating; adapt definitions to the host only when necessary and authorized.

For interface design and motion, choose the relevant installed skills:
- design-taste-frontend: art direction, visual hierarchy, layout, imagery, and browser review.
- high-end-visual-design or gpt-taste: explicitly invoke one by name when its opt-in style suits the brief. Choose a coherent direction rather than combining conflicting style rules.
- animation-vocabulary: translate vague motion requests into precise terms.
- emil-design-eng: interaction details, timing, easing, and component polish.
- gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-performance, gsap-plugins, gsap-utils: GSAP implementation and review when the stack and task call for it.
- gsap-react or gsap-frameworks: framework-specific animation setup when applicable.
- cinematic-scroll-storytelling: Lenis and ScrollTrigger choreography when scroll-led storytelling fits the content.
- find-animation-opportunities, improve-animations, review-animations: identify useful motion, plan improvements, and audit the result. Respect the read-only scope of analysis skills; implement changes in a separate implementation step.
- reanimate: analyze a supplied website, recording, or clip and adapt the requested motion to this project's content and stack.
- hyperframes and its companion skills: create editable motion graphics or video when requested. Use reverse-any-video for supplied video references and style-sampling or hyperframes-registry when appropriate.
- imagegen-frontend-web: plan consistent visual references and assets using the host's available image-generation tools. Keep imagery, typography, palette, lighting, and materials consistent across pages.

Apply these only when relevant. Installing a skill provides instructions and supporting files; it does not provide missing image-generation access, external services, browser tools, or runtime dependencies. Check prerequisites before using them, explain material limitations, and use available alternatives honestly. Handle setup separately from the application's runtime dependencies. Obtain required authorization for paid generation, external uploads, telemetry, deployments, or other actions outside the task's scope.

Implement the requested result, beyond installing skills or writing a plan. Establish a visual direction suited to the audience. Use purposeful composition, typography, spacing, color, imagery, and responsive behavior. Add interaction feedback, transitions, entrances, exits, and scroll choreography where they support the experience. Preserve native scrolling, readable content, keyboard navigation, visible focus, reduced-motion preferences, and stable layouts. Use restrained timing and easing; avoid motion that delays interaction. Prefer the existing stack and native APIs for simple effects. Add libraries only when justified and allowed by the project.

Use specialist agents in parallel for independent work when supported:
- Give each a clear objective, scope, deliverable, and completion criteria.
- Assign separate file ownership for implementation; agree on shared interfaces first.
- Run independent research and review alongside implementation when useful.
- Keep dependent work sequential.
- Have the coordinating agent integrate results, resolve conflicts, and verify the complete change.
- For small tasks, work directly without unnecessary delegation.

Continue through implementation and verification. Run appropriate tests, checks, and builds. Inspect the rendered result on desktop and mobile when browser tools are available, including interaction, scrolling, reduced motion, console errors, and performance. Review substantial changes and resolve actionable findings. Report only checks actually performed and agents actually used.

Ask questions only when missing information materially affects the outcome or approval is required. Complete authorized preparation before requesting approval so the proposed action is concrete and reviewable.

Finish with a concise report: what changed; skills, workflows, and agents used; validation results; and remaining limitations or required setup.
```
