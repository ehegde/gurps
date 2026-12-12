# Frostrix Fork

This is a fork of the [GURPS 4e Game Aid](https://github.com/crnormand/gurps) system for Foundry VTT. It adds Energy-based magic, a damage-absorbing Barrier, critical damage, Night Energy and a set of fixes.

Follow sections 1–4 once per world and once per character. Sections 5–8 explain how each feature behaves at the table.

**Contents**

1. [Install](#1-install)
2. [Set up Foundry (once per world)](#2-set-up-foundry-once-per-world)
3. [Set up a character in GCS](#3-set-up-a-character-in-gcs)
4. [Import the character](#4-import-the-character)
5. [Magic: casting, channeling, maintaining](#5-magic-casting-channeling-maintaining)
6. [Combat and damage](#6-combat-and-damage)
7. [Night Energy](#7-night-energy)
8. [Other changes](#8-other-changes)
9. [Settings reference](#9-settings-reference)
10. [Testing tips](#10-testing-tips)
11. [Local development](#11-local-development)

---

## 1. Install

1. Install this system in place of the official GURPS 4e Game Aid (see [section 11](#11-local-development) for building it locally).
2. Install and enable the **[Bar Brawl](https://foundryvtt.com/packages/barbrawl)** module. It draws the Energy and Barrier bars on tokens. Everything else works without it.

## 2. Set up Foundry (once per world)

Do these as the GM, in **Game Settings → GURPS 4e Game Aid (Unofficial)**.

### 2.1 Create the Energy and Barrier trackers

1. Click **Resource Tracker Manager → View and Edit Trackers**.
2. Click **+** and create these two templates. The **Alias** must be exactly as shown:

   | Template Name | Alias | Bar Min color | Bar Max color |
   |---|---|---|---|
   | Energy | `energy` | any (bar when empty) | e.g. yellow |
   | Barrier | `barrier` | any (bar when empty) | e.g. pink |

3. Click **Update**.

Every character and NPC with Energy or Barrier needs these templates. A GCS import stops with an error if a character has one of these attributes and its template is missing.

### 2.2 Check the Frostrix Fork Settings

1. Click **Frostrix Fork Settings** (snowflake button).
2. Leave everything on unless you want a feature off. Each setting is described in [section 9](#9-settings-reference).
3. Click **Save Changes**.

### 2.3 Check these main GURPS settings

| Setting | Should be | Why |
|---|---|---|
| Damage: Blunt Trauma | Off | Replaced by FROSTRIX Blunt Trauma. It's switched off automatically once per world. |
| Automatically Add Cumulative Parry Penalties | On | Parry penalties in combat (section 6.4). |
| Use Tagged Modifiers → Auto Add | On | Needed for the parry penalties to reach the roll. |
| Status Effects: Auto Reeling and Tired | On | Otherwise Reeling and Tired must be toggled by hand. |
| Use Physical Dice | Off | Only turn on for testing (section 10). |

### 2.4 Token rotation (optional)

If tokens and their facing arrows don't turn when they move:
- Turn on **Configure Settings → Core → Automatic Token Rotation**.
- Untick **Lock Rotation** in each token's config.

## 3. Set up a character in GCS

### 3.1 Add the Energy attribute

1. In GCS, open the character's **Settings → Attributes**.
2. Add an attribute with these values:

   | Field | Value |
   |---|---|
   | ID | `energy` |
   | Attribute Type | Pool |
   | Placement | Automatic |
   | Short Name | `Energy` |
   | Full Name | `Energy` |
   | Base Value | `$ht` (starts equal to HT) |
   | Cost per Point | `3` |
   | SM Reduction | `0%` |
   | Counts up from its value | unchecked |

3. Raise or lower Energy on the character sheet. Each level above HT costs 3 points.

### 3.2 Add the Barrier attribute (if the character has one)

1. In the same **Attributes** settings, add an attribute:

   | Field | Value |
   |---|---|
   | ID | `barrier` |
   | Attribute Type | Pool |
   | Short Name / Full Name | `Barrier` |
   | Base Value | `0` |
   | Counts up from its value | unchecked |

2. Set the character's Barrier value on their sheet, e.g. +10.

The IDs must be exactly `energy` and `barrier` (case doesn't matter), so they match the tracker templates from 2.1.

### 3.3 Set up spells

For each spell, fill in these GCS fields:

| GCS field | What the fork does with it | Example |
|---|---|---|
| Casting Cost | Energy or HP paid when the spell is rolled | `3` |
| Casting Time | Turns of channeling in combat (section 5.2) | `1 second`, `3 second` |
| Maintenance Cost | Cost per turn to keep it going (section 5.3) | `3` |
| Notes | On-the-Fly buttons (e.g. `[2d6+2 cr]`) are shown when the spell is ready | `Launch an ice ball [1d6+4 cr]` |

- Use whole numbers for costs. A blank or text cost isn't charged.
- Leave Maintenance Cost blank for spells that can't be maintained.

### 3.4 Free spells (no points spent)

GCS gives a spell with no points level 0, which can't be rolled. For spells the character gets for free:

1. Add the level to the start of the spell's notes in GCS, e.g. `(RSL 14) Create a small ice ball...`.
2. Import the character. The spell gets level 14 and its SL becomes rollable.

Spells with points keep the level GCS calculates, even if their notes say `(RSL #)`.

## 4. Import the character

1. Save the `.gcs` file in GCS.
2. In Foundry, open the character's sheet and click **Import**, then choose the file.
3. Check the result:
   - **Resource Trackers:** Energy and Barrier have the same max and current values as in GCS.
   - **Tokens:** with Bar Brawl, the prototype token and every placed token get bars for HP, FP, Energy and Barrier. The bars are along the bottom (outside), visible to everyone, and labelled.
   - **Free spells:** these have levels from their `(RSL #)` notes.

If the import stops with "no Resource Tracker template has an Alias matching…", create the missing template (2.1) and import again.

**Re-importing:** do it whenever you change the character in GCS. It updates the trackers and bars instead of duplicating them.

**NPCs without GCS:** use the **Mook Generator**. It has Energy and Barrier fields, and a value above 0 adds that tracker. DR goes on every hit location you tick under **DR Locations**, and all locations are ticked by default.

## 5. Magic: casting, channeling, maintaining

### 5.1 Casting a spell

1. Click the spell's **SL** on the character sheet.
2. A **Cast [spell]** window shows the cost and exactly what each choice will deduct:
   - **Pay with Energy:** e.g. `Energy 6 → 3`. If Energy is short, the rest comes from HP: `Energy 1 → 0, HP 12 → 10`.
   - **Pay with HP:** e.g. `HP 12 → 9`.
   - With no Energy left, only **Pay with HP** is offered.
3. The roll is made and the cost is paid, **whether the roll succeeds or fails**. The chat message shows what was paid.

Cancelling the window, or the roll confirmation dialog, cancels the cast and nothing is paid.

### 5.2 Casting time (channeling)

This only applies in a combat that has started. Out of combat, every spell is ready at once.

1. After a successful roll, the spell channels for **casting time − 1** of the caster's turns:

   | Casting time | Ready |
   |---|---|
   | 1 second | this turn |
   | 2 seconds | the caster's next turn |
   | 3 seconds | two of the caster's turns later |

2. The combat tracker shows a blue badge on the caster, e.g. `⏳ Explosive Shard Sphere: 2 turn(s)`. The GM or owner can click ✕ to stop.
3. When it's ready, chat says "Varia Strix: Explosive Shard Sphere is ready!" with the On-the-Fly buttons from the spell's notes. The badge turns green until the end of that turn.

**Keeping concentration:** while channeling, the caster must roll **Will−3** if they:
- take HP injury (applied in the Apply Damage Dialog);
- roll an attack or another spell;
- roll Dodge, Parry or Block.

Failing (or cancelling) the Will roll breaks the channeling. A failed spell roll doesn't channel, but its cost is still paid.

### 5.3 Maintaining a spell

This applies to spells with a Maintenance Cost, in a combat that has started.

1. Once the spell is ready, the combat tracker shows a purple badge, e.g. `🔁 Temperature Control: maintained (3/turn)`.
2. At the start of each of the caster's later turns, the badge turns orange (`maintain? (3)`). The owner and GM get a private chat message with **Maintain** and **Stop**.
3. Choose:
   - **Maintain:** opens the same Energy or HP window and pays the cost. If Energy runs out, the rest comes from HP.
   - **Stop:** ends the spell.
   - **Neither:** the spell drops when the caster's turn ends.

Nothing is charged until **Maintain** is clicked, so the caster can do something else that turn without paying. The ✕ on the badge stops the spell at any time. A caster can maintain several spells at once.

## 6. Combat and damage

### 6.1 Targets in chat

Attack and spell rolls show **Target: [name]** in red when the roller has tokens targeted.

### 6.2 Critical damage

1. A **critical success** on a melee attack, ranged attack or spell adds "Critical! The next damage roll this turn is doubled." to the chat message.
2. The roller's **next damage roll** is marked. It doesn't matter whether it comes from the D: button or a damage On-the-Fly formula.
3. In the Apply Damage Dialog, **Critical: double rolled damage** (under Tactical Rules) is checked. The rolled damage is doubled before barrier, DR and wounding, so 8 becomes 16.

The crit expires after that one damage roll, at the end of the turn, or on the next attack or spell that isn't a crit. A spell that channels keeps its crit until it's ready.

Critical success needs 3–4, or 3–5 at effective skill 15, or 3–6 at 16+. A plain `3d6` roll with no skill is a crit on 3–4 but doesn't double damage.

### 6.3 Barrier

For a target with a Barrier tracker:

1. In the Apply Damage Dialog, **Barrier absorbs damage first** (under Tactical Rules) is checked.
2. Damage of any type comes off the Barrier 1:1 first, before DR and wounding. Only the leftover continues as normal:
   - 9 imp vs Barrier 10, DR 3: Barrier 10 → 1, no HP lost.
   - 9 imp vs Barrier 5, DR 3: Barrier breaks, 4 imp left, (4 − 3) × 2 = 2 HP.
3. Calculation & Results and the chat message show what the Barrier absorbed.

Untick the box to ignore the Barrier for one attack. The **Directly Apply** box at the top of the dialog skips the Barrier.

### 6.4 FROSTRIX Blunt Trauma

A **crushing** hit that DR fully blocks still does **1 HP per full 5 points** of damage:

| DR | Attack | HP lost |
|---|---|---|
| 7 | 4 cr | 0 |
| 7 | 5 cr | 1 |
| 11 | 10 cr | 2 |
| 7 | 10 cr | 3, normal injury (DR didn't block it all) |
| 7 | 5 imp | 0 (not crushing) |

It doesn't apply when the Barrier stopped the hit. It has its own checkbox under Tactical Rules.

### 6.5 Cumulative parry penalties

In a combat that has started, each extra parry with the same weapon in a turn gets a cumulative penalty, which resets at the start of the token's own turn:

| Case | Per extra parry |
|---|---|
| Normal | −4 (−4 on the 2nd, −8 on the 3rd) |
| Fencing weapon (Parry ends in `F`) or Weapon Master / Trained by a Master | −2 |
| Both | −1 |

Roll parries from the token's sheet or Quick Roll so the penalty is tracked on that token.

### 6.6 Maneuvers & Status window

- Each combatant in the combat tracker has a **chess knight** button (GM and the token's owners). It opens one shared window at the top left of the screen; clicking another combatant's button switches it to that token.
- **Maneuvers tab:** large buttons with the name and a short summary (Move · Defense · what it does), grouped Basic / All-Out Attack / All-Out Defense / Other. The current maneuver is highlighted. Only maneuvers turned on in Combat Options are shown.
- Players can change the maneuver here only on that token's turn (the GM any time). Off-turn changes still work from the token HUD or the tracker's maneuver menu.
- Picking a new maneuver closes the window for the person who picked it. Others with the window open (e.g. the GM) see the new maneuver but keep their window open. To keep the same maneuver, just close the window.
- The maneuver can be changed any number of times during the turn. A change keeps the actions, attacks and defenses already used this turn (the token HUD and tracker menus still reset them, as before).
- **Status tab:** every status effect, grouped, with postures first. **Standing** removes the current posture. Click a status to toggle it.
- An open window follows the turn: it switches to each new combatant the user may see (the GM: every combatant; a player: their own).
- With **Open the Maneuvers & Status window when a turn starts** on, a closed window opens on the token whose turn starts, for its owners. The GM gets it for combatants no connected player owns.
- The token HUD maneuver palette and the combat tracker maneuver menu work as before.

### 6.7 Maneuver rules

With **Corrected maneuver rules** on:

- A maneuver's bonuses (and kept Aim/Evaluate bonuses) apply as soon as it's picked. Before, picking any maneuver removed them until the next turn or attack.
- **Aim:** Acc includes a scope ("3+1" = 4), and the scope can't add more than the base Acc. A blank Acc counts as 0, so set Acc in GCS (Innate Attacks are usually Acc 3).
- **Evaluate:** the bonus applies to melee attacks only, against the foe targeted while evaluating. Evaluating someone else starts again at +1.
- **Move:** Sprint's +20% starts on the second Move turn in a row.
- **Move and Attack:** ranged attacks also have a skill maximum of 9.
- **All-Out Attack:** Determined is +4 melee / +1 ranged. Strong adds +2 damage or +1 per die (melee). Ranged allows half Move.
- **All-Out Defense:** Increased Dodge/Parry/Block give +2 to that defense only. Plain All-Out Defense (all three) is left out of the Maneuvers & Status window.
- Feint and Wait tooltip icons match what they allow.
- Maneuvers already on a token keep their old move until picked again.

With **Aim is spoiled by defending or injury** on (B364), while on Aim: an active defense spoils the aim; being injured asks for a Will roll, and failing it spoils the aim. A spoiled aim loses its bonus, and that turn doesn't count toward the next one.

In the Maneuvers & Status window, **Change Posture** switches to the Status tab instead of closing.

## 7. Night Energy

1. On a scene, click **Transition to Darkness**. A scene counts as night when its darkness reaches the threshold in Frostrix Fork Settings (default 1, full darkness).
2. Every token on that scene with Energy gets its **max doubled and Energy refilled**, e.g. 3/3 → 6/6. Tokens placed while it's dark get the same.
3. Click **Transition to Daylight**. Max Energy goes back to normal and current Energy is **halved, rounded down**, e.g. 5/6 → 2/3.

- **Chat:** players see "Night falls on [scene]. Energy surges." The GM also gets a private list of every token's Energy before and after.
- **NPCs:** each unlinked token (e.g. several copies of one NPC) is doubled on its own.
- **PCs:** a linked character is doubled once, however many of their tokens are on dark scenes.

## 8. Other changes

- **NPC/mini sheet:** shows Energy (yellow) and Barrier (pink) bars next to HP and FP. Bar Max colors from the tracker templates replace these.
- **Full (GCS) sheet:** shows Resource Trackers right below Hit Points and Fatigue, with a **+** to add one.
- **Parry and Block:** work for weapons with brackets in their usage (e.g. `Swung [Staff]`) or trailing spaces in their name.
- **Chat buttons** (e.g. the D: damage button) use the token that rolled. This fixes "No melee or ranged attack" on unlinked tokens.
- **GCS portraits:** import correctly ("invalid base64 data" fixed).
- **Rolling:** no longer warns "Token is not linked to an actor".
- **Game Paused:** the logo is shown larger.
- **Switching sheets** (Full ↔ Editor): fixed a race that could leave the sheet unable to open again until a browser refresh.
- **Status effects (GURPS 4e fixes):**
  - Do Nothing / Sit now give Move 0 (and Sprint 0). Before, Move 0 was replaced with full Basic Move, so a Reeling or Tired token on Do Nothing showed full Move.
  - Reeling / Tired halve Dodge *after* the encumbrance penalty (B419, B426). Tired's ST halving rounds up.
  - Stun applies its Do Nothing maneuver correctly.
  - Drowsy gives −2 to self-control (not perception). Nausea's −2 also applies to skills, spells and attacks. Severe Pain (2nd variant) gives −5.
  - Each tagged modifier applies once per roll.
  - Quick-roll Dodge uses the current (halved, encumbered) Dodge.
  - "Status Effects: Auto Reeling and Tired" also catches HP/FP changes from nested updates.
  - The Dodge roll dialog explains a halved Dodge ("Dodge 9 halved to 5 (Reeling)").
  - Basic Abstract Difficulty statuses (BAD −5 to +5, GURPS Action 2) add their number to skill rolls.
  - Agony and Disabled force Do Nothing in combat. Attack, Dodge, Parry, Block and spell rolls with Agony, Disabled or Pinned ask for confirmation (spells ask before the Energy/HP dialog).
  - Posture Move penalties still apply only in combat (unchanged).
  - Changed status definitions only affect newly toggled effects: toggle existing ones off and on.
  - Each item has a toggle in the Status Effects group (section 9). Changing those needs a reload; the dialog offers it.

## 9. Settings reference

All of these are in **Game Settings → GURPS 4e Game Aid (Unofficial) → Frostrix Fork Settings**, and all are on by default.

| Group | Setting | What it does |
|---|---|---|
| Spells | Pay spell cost from Energy or HP | The cast window and payment (5.1) |
| Spells | Track spell casting time (channeling) | Channeling countdown and Will checks (5.2) |
| Spells | Track maintained spells | Maintain / Stop each turn (5.3) |
| GCS Import | Map custom pool attributes to Resource Trackers | Energy and Barrier imported from GCS (4) |
| GCS Import | Add Bar Brawl bars for HP, FP and mapped pools | Token bars on import (4) |
| GCS Import | Use (RSL #) in spell notes as the spell's level | Free spells (3.4) |
| Damage | Barrier absorbs damage first (default) | Whether the Barrier box starts checked (6.3) |
| Damage | FROSTRIX Blunt Trauma (default) | Whether the Blunt Trauma box starts checked (6.4) |
| Damage | Critical attacks and spells double the next damage roll | Critical damage (6.2) |
| Combat | Maneuvers & Status window | Combat tracker button and window (6.6) |
| Combat | Open the Maneuvers & Status window when a turn starts | Auto-open on turn start (6.6) |
| Combat | Corrected maneuver rules | Maneuver fixes (6.7) |
| Combat | Aim is spoiled by defending or injury | Losing aim (6.7) |
| Status Effects | Correct Move and Dodge for statuses and maneuvers | Move 0 on Do Nothing/Sit, Dodge halving order, Tired ST rounding, quick-roll Dodge (8) |
| Status Effects | Explain a halved Dodge in the roll dialog | "Dodge 9 halved to 5" line (8) |
| Status Effects | Corrected status modifiers | Stun, Drowsy, Nausea, Severe Pain −5, once-per-roll modifiers (8) |
| Status Effects | Basic Abstract Difficulty statuses modify skill rolls | BAD statuses (8) |
| Status Effects | Agony, Unconscious and Pinned: no attacks or defenses | Do Nothing and roll confirmation (8) |
| Status Effects | Auto Reeling and Tired: catch every HP/FP change | Nested-update detection (8) |
| Night | Double Energy at night | Night Energy (7) |
| Night | Night darkness threshold | Darkness level that counts as night, 0 to 1 (default 1) |

## 10. Testing tips

- **Force a critical success:** turn on **Use Physical Dice** in the GURPS settings. Every roll then asks for its dice, so enter `1, 1, 1`. Turn it off when done.
- **Channeling and maintenance:** add the caster and one other token to a combat, click **Begin Combat**, then use the arrows to step through turns.
- **Night Energy:** use **Transition to Darkness / Daylight** in the Lighting controls on a scene with an Energy token.

## 11. Local development

1. Install dependencies once: `npm install --no-audit --no-fund --ignore-scripts`.
2. Build and copy into Foundry: run `.\deploy-local.ps1` from the repo root. It builds into `dist/` and mirrors it to `%LOCALAPPDATA%\FoundryVTT\Data\systems\gurps`.
3. Reload Foundry.

If `npm install` fails with `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, antivirus HTTPS scanning (e.g. Avast Web Shield) is intercepting the download. Turn off HTTPS scanning and retry.

Keep this file updated as features are added.
