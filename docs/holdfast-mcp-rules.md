# HOLDFAST Unreal MCP rules

Unreal MCP is experimental. Use it on the local PC, with the editor open, to speed up scene work. The human still decides design, art, and whether a change is good.

---

## Allowed

An agent connected to Unreal MCP may:

- Inspect the open map, selected actors, and available toolsets
- Place and move placeholder actors on the Holdfast test map
- Create folders that match the migration map
- Add or edit data table rows after the PRD numbers
- Build simple UMG layout drafts
- Run editor automation tests that already exist
- Take editor screenshots for a playtest check
- Change lighting and camera values that the PRD already locked, then report the result

---

## Ask first

An agent asks before it:

- Creates or deletes a map
- Replaces faction art
- Changes win conditions, costs, or mission complete checks
- Enables extra plugins
- Packages a build
- Changes source-control settings
- Touches the browser slice

---

## Do not

An agent must not:

- Expose the MCP server beyond localhost
- Commit `Binaries/`, `Intermediate/`, `Saved/`, or `DerivedDataCache/`
- Treat a Blueprint-only prototype as the match-rule authority
- Mark a milestone done without a Play In Editor check
- Start Deepcut, Signal Compact, or 2v2 work before the Warden first slice passes
- Rewrite the concept fantasy

---

## Project instructions

Paste this into Project Settings > Agentic Workflows > Model Context Protocol:

```
HOLDFAST is a 2060 RTS. Keep the locked isometric-style camera. One tile is 400 cm. Walls must join on the grid. Match rules live in C++ and data tables. Do not change win conditions, faction doctrine, or mission order unless the PRD changes. Work on the Warden first slice before other factions. Keep MCP local. After editor changes, say what was placed and what still needs a Play In Editor check.
```

---

## Review

After an MCP session, a human or a later playtest pass checks:

1. Walls still join.
2. The gate still opens and seals.
3. Units still face their travel direction.
4. The HUD still shows stockpiles and gate state.
5. The current mission can still be completed.
