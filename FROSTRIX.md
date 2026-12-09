# Frostrix Fork

Changes this fork makes to the [GURPS 4e Game Aid](https://github.com/crnormand/gurps) Foundry VTT system, plus what you need to set up to use them. Keep this file updated as features are added.

## Changes from the original project

- Rolling a spell's Skill Level deducts the spell's Cost from the caster's FP on a successful roll.
- A GCS import maps custom pool attributes (anything except HP, FP and QP) onto the Resource Tracker whose template Alias matches the attribute's id or name, using GCS's max and current values.
- A GCS import stops with an error, before changing the actor, if a custom pool attribute has no matching Resource Tracker template.
- A GCS import sets up Bar Brawl token bars for HP, FP and every mapped pool, with a shared position, visibility and label style.
- The Resource Tracker Manager has Bar Min and Bar Max color pickers that set the colors of a tracker's Bar Brawl bar.
- A "Frostrix Fork Settings" dialog in Game Settings turns each fork feature on or off.
- The Full (GCS) sheet shows Resource Trackers directly below Hit Points and Fatigue, with a visible "+" button and a "None" message when empty.
- Parry and Block find weapons whose mode contains brackets (e.g. `Swung [Staff]`) or whose name has trailing spaces.
- GCS portrait import builds a valid image data URI, so imports no longer fail with "The img field contains invalid base64 data".
- Rolling no longer shows a "Token is not linked to an actor" warning for orphaned tokens on the scene; it is logged to the console instead.
- The Game Paused screen shows the system logo at 400px wide instead of 50px.
- `deploy-local.ps1` builds the system on Windows and copies it into the local Foundry install.

## Required modules

- **[Bar Brawl](https://foundryvtt.com/packages/barbrawl)**: needed for the token bars created on GCS import. Without it, everything else still works and no bars are created.

## Setup

### Game Settings

1. Open **Game Settings → GURPS 4e Game Aid (Unofficial) → Resource Tracker Manager → View and Edit Trackers**.
2. Add one template per custom pool your characters use. The **Alias** must match the pool's attribute id in GCS (matching ignores case). For this campaign:

   | Template Name | Alias |
   |---|---|
   | Energy | `energy` |
   | Barrier | `barrier` |

3. Optionally set **Bar Min** (empty) and **Bar Max** (full) colors for each template. These colors are used for the bar the next time a character is imported.
4. Click **Update**.
5. Open **Game Settings → GURPS 4e Game Aid (Unofficial) → Frostrix Fork Settings** and check that the features you want are on. All are on by default:
   - Auto-deduct FP on successful spell cast
   - GCS Import: Map custom pool attributes to Resource Trackers
   - GCS Import: Add Bar Brawl bars for mapped pools

### GCS character sheets

1. In GCS, open the sheet's **Attributes** settings and add each custom resource as an attribute of type **Pool**.
2. Set the attribute's **ID** to the same value as the Resource Tracker template's Alias (`energy`, `barrier`).
3. Give it a name (e.g. `Energy`, full name `Energy Reserve`) and a base value or formula for its maximum.
4. Save the `.gcs` file and import it in Foundry.

If a sheet has a pool attribute with no matching template, the import stops and lists the missing pools. Add the template or turn off pool mapping in Frostrix Fork Settings, then import again.

## Local development

Run `.\deploy-local.ps1` from the repo root. It installs dependencies if `node_modules` is missing, builds into `dist/`, and mirrors the result to `%LOCALAPPDATA%\FoundryVTT\Data\systems\gurps`. Reload Foundry afterwards.

If `npm install` fails with `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, antivirus HTTPS scanning (e.g. Avast Web Shield) is intercepting the connection. Turn off HTTPS scanning and retry.
