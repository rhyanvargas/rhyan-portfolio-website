---
name: "source-command-quick-start"
description: "Migrated source command `quick-start`"
---

# source-command-quick-start

Use this skill when the user asks to run the migrated source command `quick-start`.

## Command Template

# /quick-start

Initialize the ADSK spec-driven workflow for a project.

## Skill

Read and follow **`.agents/skills/spec-driven-workflow`**, especially `references/getting-started.md`.

## Usage

```
/quick-start
```

## Behavior

1. Detect stack (package managers, frameworks, test/lint tools).
2. Detect artifact homes (Codex `.cursor/...` vs portable `docs/...`) via `references/artifact-homes.md`; when Codex wiring is present, update or propose `.cursor/rules/project/` and `project-cmds` with real verify commands.
3. Confirm ADSK skills are discoverable under `.agents/skills/`. If missing, point to `docs/using-adsk.md` (`npx skills add rhyanvargas/agentic-development-starter-kit`).
4. End with a short **where truth lives** checklist (all four required):
   - Spec/plan artifact home (resolved path)
   - Verify commands location (`project-cmds` or portable equivalent)
   - Skills discovery path (`.agents/skills/`)
   - Next command: greenfield → `/draft-spec`; brownfield → `/extract-spec`
