# Frostrix Fork

Changes this fork makes to the [GURPS 4e Game Aid](https://github.com/crnormand/gurps) Foundry VTT system, plus what you need to set up to use them. Keep this file updated as features are added.

## Changes from the original project

- In combat, spells with a casting time of 2+ seconds channel for that many of the caster's turns minus one, shown in the combat tracker, with a "ready" chat message and Will-3 checks when the caster is injured, acts or defends.
- In combat, spells with a maintenance cost are tracked once ready: each of the caster's later turns asks Maintain or Stop, charges Energy/HP only on Maintain, and drops the spell if nobody chooses.
- Rolling a spell's Skill Level asks whether to pay its Cost with Energy or HP and deducts it on the attempt, success or failure; short Energy is topped up from HP.
- A GCS import maps custom pool attributes (anything except HP, FP and QP) onto the Resource Tracker whose template Alias matches the attribute's id or name, using GCS's max and current values.
- A GCS import stops with an error, before changing the actor, if a custom pool attribute has no matching Resource Tracker template.
- A GCS import sets up Bar Brawl token bars for HP, FP and every mapped pool, with a shared position, visibility and label style.
- The Resource Tracker Manager has Bar Min and Bar Max color pickers that set the colors of a tracker's Bar Brawl bar.
- In the Apply Damage Dialog, a target's Barrier tracker (alias `barrier`) absorbs incoming damage of any type 1:1 before DR and wounding modifiers, and only the leftover damage reaches HP; the Calculation & Results table and the chat message show what the barrier absorbed.
- The Apply Damage Dialog has a "Barrier absorbs damage first" checkbox under Tactical Rules for targets with a barrier, defaulting to the Frostrix Fork setting.
- A "FROSTRIX Blunt Trauma" rule makes a crushing hit that DR fully blocks still do 1 HP per full 5 points of damage, with its own Tactical Rules checkbox and Frostrix Fork setting (on by default).
- The built-in Blunt Trauma setting defaults to off, and is switched off once in existing worlds the first time a GM loads them.
- At night (scene darkness at or above a configurable threshold, default 1), tokens with an Energy tracker have their max Energy doubled and filled; when the scene gets lighter, the original max is restored and current Energy is halved, rounded down.
- A "Frostrix Fork Settings" dialog in Game Settings turns each fork feature on or off.
- Attack and spell roll chat messages show the names of the tokens the roller is targeting, in red.
- A GCS import uses `(RSL #)` in a spell's notes as its level when GCS gave it level 0, so free spells can be rolled.
- The Full (GCS) sheet shows Resource Trackers directly below Hit Points and Fatigue, with a visible "+" button and a "None" message when empty.
- Parry and Block find weapons whose mode contains brackets (e.g. `Swung [Staff]`) or whose name has trailing spaces.
- Chat buttons from a roll (e.g. the D: damage button) use the token that rolled, so unlinked tokens whose data differs from their world actor no longer fail with "No melee or ranged attack".
- A critical success on an attack or spell marks that token's next damage roll in the same turn, and the Apply Damage Dialog doubles it (checkbox, on by default); plain 3d6 rolls show Critical Success! on 3–4.
- The NPC/mini sheet shows Energy and Barrier bars next to HP and FP when the actor has those Resource Trackers, colored by the template's Bar Max color or yellow (Energy) and pink (Barrier).
- The Mook Generator puts DR on every hit location by default, with checkboxes to pick the locations, and has Barrier and Energy fields that add those Resource Trackers when above 0.
- Cumulative parry penalties apply to any token in a started combat, without needing Max Actions, and use -2 for fencing weapons or Weapon Master / Trained by a Master and -1 for both.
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
   - **Spells:** Pay spell cost from Energy or HP; Track spell casting time (channeling); Track maintained spells
   - **GCS Import:** Map custom pool attributes to Resource Trackers; Add Bar Brawl bars for HP, FP and mapped pools; Use (RSL #) in spell notes as the spell's level
   - **Damage:** Barrier absorbs damage first (default); FROSTRIX Blunt Trauma (default)
   - **Night:** Double Energy at night; Night darkness threshold (default 1)
6. The built-in **Damage: Blunt Trauma** setting is turned off automatically the first time a GM loads the world with this fork. After that it's left as you set it, so you can turn it back on in **Game Settings → GURPS 4e Game Aid (Unofficial)** if you want both rules available.

### FROSTRIX Blunt Trauma

Applies only to **crushing (cr)** damage that DR fully blocks. The target loses 1 HP per full 5 points of the damage that reached DR, with no wounding modifiers:

| DR | Attack | HP lost |
|---|---|---|
| 7 | 4 cr | 0 (under 5) |
| 7 | 5 cr | 1 |
| 11 | 10 cr | 2 |
| 7 | 10 cr | 3, normal injury; DR didn't block it |
| 7 | 5 imp | 0; not crushing |

- If the barrier absorbs the whole hit, the rule doesn't apply. If part of the hit gets past the barrier and DR blocks the rest, the rule uses the part that reached DR.
- It's separate from the built-in Blunt Trauma rule. If both would apply to the same hit, only FROSTRIX Blunt Trauma is used.

### Night Energy

A scene counts as night when its darkness level is at or above **Night darkness threshold** in Frostrix Fork Settings. The default is 1, the full darkness set by the **Transition to Darkness** button.

- **When a scene turns to night:** every token on it with an Energy tracker (alias `energy`) gets its max Energy doubled and its current Energy filled to that max. Tokens placed on a dark scene get the same.
- **When the scene drops below the threshold:** the token's original max Energy is restored and its current Energy is halved, rounded down. Example: Energy 3/3 becomes 6/6 at night; after spending 1 it's 5/6; at daybreak it's 2/3.
- **Unlinked tokens** (one NPC actor placed several times) are each doubled and restored on their own.
- **Linked tokens** (usually PCs) share the character's Energy, so it's doubled once and stays doubled until none of that character's tokens are on a dark scene.
- **Changing the settings:** turning the feature off or changing the threshold re-checks every scene. Turning it off restores any doubled tokens.
- **Loading the world:** every scene is checked against its saved darkness when the GM logs in, so tokens on a scene saved as dark are doubled, and doubled tokens on a light scene are restored.
- **Chat:** nightfall and daybreak each post two messages from "Night Energy":
  - **Public:** only that the effect happened, e.g. "Night falls on Jungle. Energy surges."
  - **GM only:** each changed token's Energy before and after, e.g. `Varia Strix: 2/3 → 6/6`.
  - A token placed at night gets only the GM message, so players don't learn a token was placed.
  - Nothing is posted if no token changed.
- **Re-importing from GCS at night:** the GCS values replace the doubled max. The token is still marked as doubled, so it won't be doubled again until the next nightfall, and daybreak restores the saved original max.

### Cumulative parry penalties

Uses the existing **Automatically add cumulative parry penalties** setting in the main GURPS settings (on by default).

- **When:** the token is a combatant in a combat that has started (round 1 or later). It no longer depends on the Max Actions setting.
- **Penalty per extra parry with the same weapon in a turn** (B376): −4 normally; −2 for a fencing weapon (its Parry ends in `F`, e.g. `11F`) or with Weapon Master / Trained by a Master; −1 with both. Example: −4 on the 2nd parry, −8 on the 3rd.
- **Reset:** at the start of the token's own turn, and when combat starts.
- Weapon Master counts for any weapon, whatever its specialty in GCS.
- A Parry Penalty set by hand in the weapon editor to anything other than −4 is used as is.
- The penalty is added through tagged modifiers, so **Use Tagged Modifiers → Auto Add** must be on (the default).
- Roll the parry from the token (its sheet or Quick Roll). For an unlinked token, a parry rolled from the Actors-sidebar sheet doesn't see the token's penalties.

### Mook Generator

- **DR:** the DR value goes on every hit location that's checked under **DR Locations**. All 13 locations are checked by default. Untick a location (e.g. Eye) to leave it at DR 0.
- **Barrier and Energy:** set them under Secondary Attributes. A value above 0 adds that Resource Tracker at full (e.g. Barrier 10/10). 0, the default, adds nothing.
  - If the Resource Tracker Manager has a template with alias `barrier` or `energy`, the tracker uses its name and settings.
  - Without a template, a plain tracker named Barrier or Energy is created.
  - A Barrier tracker gets barrier damage handling in the Apply Damage Dialog either way, and Energy gets Night Energy.
- To change the starting values for every new mook, use **Mook Generator Default Editor** in the GURPS settings.

### Spell costs

- **Choosing how to pay:** rolling a spell's Skill Level opens a window first, with **Pay with Energy** and **Pay with HP**. Each option shows exactly what will change, e.g. `Energy 6 → 3` or `HP 12 → 9`.
- **Short Energy:** Energy pays what it can and HP covers the rest. Example: cost 3 with 1 Energy left gives `Energy 1 → 0, HP 12 → 10`.
- **No Energy:** with no Energy tracker, or Energy at 0, only Pay with HP is offered.
- **When it's paid:** when the roll is made, success, failure or critical failure. Cancelling the window, or the roll confirmation dialog, cancels the cast without paying.
- **In chat:** the roll message shows what was paid.
- **Which spells:** only ones with a whole-number Cost. A blank or text Cost isn't charged. Spells with a `*Costs` modifier in their On-the-Fly formula use that instead.
- Turn it off with "Pay spell cost from Energy or HP" under Spells in Frostrix Fork Settings.

### Spell casting time (channeling)

Only applies in a combat that has started. Out of combat, spells are ready at once and nothing is tracked.

- **Countdown:** a successful spell channels for (casting time − 1) of the caster's turns:
  - 1 second: ready this turn.
  - 2 seconds: ready on their next turn.
  - 3 seconds: ready two of their turns later.

  The casting time's leading number is used, so `3 second`, `3 seconds` and `3` are all 3.
- **Combat tracker:** the caster's row shows a blue badge, e.g. `⏳ Explosive Shard Sphere: 2 turn(s)`, with a ✕ to stop channeling (GM and owner).
- **When it's ready:** chat posts "Varia Strix: Explosive Shard Sphere is ready!" with the On-the-Fly buttons from the spell's notes (e.g. its damage). The badge turns green, `✨ … : ready`, until the end of that turn.
- **Critical success:** a crit on the spell roll carries over, so the damage rolled once it's ready is doubled.
- **Will-3 checks:** while channeling, any of these makes the caster roll Will-3:
  - taking HP injury in the Apply Damage Dialog;
  - rolling an attack or spell;
  - rolling Dodge, Parry or Block.

  Failing, or cancelling the roll, breaks the channeling. Chat says what happened either way.
- **Failed spells:** don't channel. The cost is still paid.
- **One at a time:** a new successful spell replaces the one being channeled.
- Turn it off with "Track spell casting time (channeling)" under Spells in Frostrix Fork Settings.

### Maintained spells

Spells with a maintenance cost in GCS (e.g. Temperature Control, maintain 3) are tracked in a started combat.

- **Starting:** once the spell is ready, the combat tracker shows a purple badge, e.g. `🔁 Temperature Control: maintained (3/turn)`.
- **Each later turn:** at the start of each of the caster's later turns, the badge turns orange (`maintain? (3)`). The caster's owner and the GM get a whispered chat message with **Maintain** and **Stop** buttons.
  - **Maintain** opens the same Energy/HP window as casting, then pays. If Energy is short, the rest comes from HP.
  - **Stop** ends the spell.
  - The first person to decide wins; later clicks just show a notice.
- **Nothing is charged until Maintain is clicked.** If nobody decides before the caster's turn ends, the spell drops and chat says so.
- **Stopping early:** the ✕ on the badge stops it at any time.
- **Several spells:** a caster can maintain several spells at once. Recasting a spell that's already maintained replaces it.
- **Out of combat:** maintenance isn't tracked.
- Turn it off with "Track maintained spells" under Spells in Frostrix Fork Settings.

### Critical damage

- **What arms it:** a critical success on a melee attack, ranged attack or spell. The chat message adds "Critical! The next damage roll this turn is doubled." Skills, defenses and plain 3d6 rolls don't arm it.
- **What uses it:** that token's next damage roll, whether from the D: button or a damage On-the-Fly formula. The damage message says "Critical damage: doubled in the Apply Damage Dialog."
- **In the Apply Damage Dialog:** a **Critical: double rolled damage** box under Tactical Rules, checked by default. It doubles the rolled damage before barrier, DR and wounding (8 → 16), and Calculation & Results shows a Critical row.
- **When it expires:**
  - after that one damage roll;
  - at the end of the turn, in combat;
  - on the next attack or spell roll that isn't a critical success.
- The **Directly Apply** box isn't doubled.
- **Plain 3d6 rolls** with no skill (e.g. `/r 3d6`) show Critical Success! on 3 or 4.
- **To test:** turn on **Use Physical Dice** in the GURPS settings and enter 1, 1, 1. Turn it off afterwards.
- Turn it off with "Critical attacks and spells double the next damage roll" under Damage in Frostrix Fork Settings.

### Barrier damage

Any actor with a Resource Tracker whose alias is `barrier` gets barrier handling in the Apply Damage Dialog. The template's "Use as Damage Type" box is not required for this; it only adds Barrier to the damage type and "apply to" lists.

- For these targets, the dialog's **Tactical Rules** section shows a **"Barrier absorbs damage first"** checkbox. Uncheck it to ignore the barrier for that attack.
- The Frostrix Fork setting only sets whether that checkbox starts checked. With the setting off, the checkbox starts unchecked, but you can still check it per attack.

- Damage is taken off the barrier first, after range (1/2D), shotgun and explosion adjustments but before DR, armor divisors and wounding modifiers.
- Leftover damage goes through DR and wounding as normal. Example: 9 imp against 5 Barrier and DR 3 leaves 4 imp, which does (4 − 3) × 2 = 2 HP.
- Several rolls in one dialog share the barrier in roll order. "Apply multiple times" recalculates after each hit, so the barrier drains across the repeats.
- The **Directly Apply** box at the top of the dialog skips the barrier, as it skips DR.
- Damage typed or applied as Barrier goes straight to the barrier with no extra absorption step.

### GCS character sheets

1. In GCS, open the sheet's **Attributes** settings and add each custom resource as an attribute of type **Pool**.
2. Set the attribute's **ID** to the same value as the Resource Tracker template's Alias (`energy`, `barrier`).
3. Give it a name and a base value or formula for its maximum.
4. Save the `.gcs` file and import it in Foundry.

If a sheet has a pool attribute with no matching template, the import stops and lists the missing pools. Add the template or turn off pool mapping in Frostrix Fork Settings, then import again.

#### Free spells: `(RSL #)` in notes

GCS gives a spell with no points level 0, so Foundry can't roll it. For spells you get for free, put the level in the spell's notes in GCS, e.g. `(RSL 14)`. On import, that number becomes the spell's level. The SL column becomes rollable, and the spell rolls, deducts FP and shows targets like any other spell.

- Only spells GCS gave level 0 are changed. A spell with points keeps the level GCS calculated, even if its notes have `(RSL #)`.
- Upper or lower case and extra spaces are fine: `(rsl 14)` and `( RSL 14 )` both work.
- The level is set on import, so re-import after adding or changing the note. Editing the note in Foundry doesn't change the level.
- Turn it off with "Use (RSL #) in spell notes as the spell's level" under GCS Import in Frostrix Fork Settings.

#### Energy attribute

Enter these values when adding the Energy attribute (step 1 above):

| Field | Value |
|---|---|
| ID | `energy` |
| Attribute Type | Pool |
| Placement | Automatic |
| Short Name | `Energy` |
| Full Name | `Energy` |
| Base Value | `$ht` (starts equal to the character's HT) |
| Cost per Point | `3` |
| SM Reduction | `0%` |
| Counts up from its value | unchecked |

The ID must be exactly `energy` so it matches the Energy Resource Tracker template's Alias. Leave **Counts up from its value** unchecked: Energy is spent down from its maximum, and the import reads GCS's current value as what's left.

Raise or lower a character's Energy on their sheet in GCS. Each level above HT costs 3 points. The import brings over the new maximum and current value.

## Local development

Run `.\deploy-local.ps1` from the repo root. It installs dependencies if `node_modules` is missing, builds into `dist/`, and mirrors the result to `%LOCALAPPDATA%\FoundryVTT\Data\systems\gurps`. Reload Foundry afterwards.

If `npm install` fails with `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, antivirus HTTPS scanning (e.g. Avast Web Shield) is intercepting the connection. Turn off HTTPS scanning and retry.
