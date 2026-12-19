# Changelog

## [0.8.4] - 2026-12-19

### Fixed

- Poison status cards now give character and NPC names their own line above the message. Long names wrap at word boundaries. The pulsing border and icon glow are preserved.
- Roll cards keep the die, attribute, modifiers, poison penalty and total on one line when applicable. This covers attribute tests, attacks, initiative, spellcasting and damage rolls for characters and NPCs.
- Long attack names wrap more evenly so the poison skull stays with the text.

### Changed

- NPC attribute tests now display the regular modifier and poison penalty separately, including when they cancel each other out.
- Compact roll cards share the same formatting for poison penalties, with short labels in English, Polish and French.

Roll calculations and poison mechanics are unchanged. Reload Foundry after updating to see the new layout on subsequent rolls. No world migration is required.

## [0.8.3] - 2026-11-09

### Changed — Unified "Compact Roll" Chat Cards

- **`module/helpers/compact-roll.mjs`** *(new)* — Shared helper module (`renderCompactRoll`, `modifierTerm`, `poisonTerm`, `flexRow`, `dealDamageAction`) that renders every roll chat card through one Handlebars template instead of each caller building its own large inline-HTML/inline-CSS string
- **`templates/chat/compact-roll.hbs`, `templates/chat/attribute-roll.hbs`** *(new)* — Shared chat card templates covering attribute tests, PC/NPC attacks, initiative, melee/sorcery damage, spellcasting, Flex Effect bonuses and Stamina boosts
- **`attack-dialog.mjs`, `npc-attack-dialog.mjs`, `npc-sheet.mjs`, `flex-dialog.mjs`, `roll-mechanics.mjs`, `roll-sorcery-damage.mjs`, `spellcasting-dialog.mjs`, `stamina-effects.mjs`** — Refactored to build their chat message content via `renderCompactRoll()`, removing hundreds of lines of duplicated inline markup/styles; no change to rolled values or game mechanics
- **`styles/roll-chat.css`, `styles/stamina-effects.css`, `styles/partials/poisoned-effects.css`, `styles/partials/attack-dialog.css`, `styles/partials/damage-dialog.css`** — Cleaned up and consolidated to match the new unified card markup, removing a large amount of now-unused CSS
- **`lang/en.json`, `lang/fr.json`, `lang/pl.json`** — Added localization keys used by the new cards: `CONAN.Roll.attributeValue`, `CONAN.Roll.total`, `CONAN.Roll.flexDieDisabled`, `CONAN.Roll.poisonPenalty`, `CONAN.Stamina.originalResult`, `CONAN.Stamina.boostedResult`
- **`system.json`** — `compatibility.verified` bumped from `14.367` to `14.370`

### Removed — Deprecated `template.json` (Foundry v14.367)

- **`template.json`** — File deleted. Its content (`Actor.types` / `Item.types`) was already fully duplicated by `documentTypes` in `system.json`, and all field schemas already live exclusively in `TypeDataModel` classes registered via `CONFIG.Actor.systemDataModels` / `CONFIG.Item.systemDataModels`. The mere presence of `template.json` triggers Foundry's console warning: *"System template.json is deprecated... Support for template.json will be removed in V16."* Removing the file silences the warning with no functional change
- **`create-release.ps1`** — Removed `template.json` from the list of files copied into release packages
- **`README.md`** — Removed `template.json` from the project structure tree

## [0.8.0] - 2026-08-28

### ⚠️ Foundry VTT Compatibility Requirement Raised to v14

- **`system.json`** — `compatibility.minimum` raised from `13` to `14`, `verified` set to `14.367`. **This version requires Foundry VTT v14 (recommended: v14.367) — Foundry VTT v13 is no longer supported or tested.**

### Fixed — Deprecated `core.rollMode` Client Setting (Foundry v14.367)

- **`actor.mjs`, `item.mjs`, `flex-dialog.mjs`, `roll-mechanics.mjs`, `roll-sorcery-damage.mjs`, `npc-sheet.mjs`** — Replaced all 15 occurrences of `game.settings.get("core", "rollMode")` with `game.settings.get("core", "messageMode")`. The `core.rollMode` client setting is deprecated in Foundry v14 (removed in v16) and was throwing a console warning/error on every attribute, skill, initiative, weapon, and sorcery damage roll. The `rollMode:` property passed to `ChatMessage.create()` / `Roll#toMessage()` is unchanged — only the underlying client setting key used to read the player's current roll mode

---

## [0.7.72] - 2026-06-12

### Fixed — NPC Attack: Incorrect Target Defense (OF)

- **`npc-attack-dialog.mjs`**, **`attack-dialog.mjs`** — Replaced `Array.from(game.user.targets)` with `canvas.tokens.placeables.filter(t => t.targeted.size > 0)` to read targeted tokens from all users, not only the current one. GM opening an NPC card while a player had targeted an enemy would see the fallback value of 5 instead of the real Physical Defense; now correctly reads e.g. 7 or 8 from the targeted token
- Also fixed `|| 5` → `?? 5` so a target with Physical Defense = 0 (unconscious rule) is no longer overridden to 5

### Fixed — NPC Attack Chat: Wrong Type Label (Ranged instead of Melee)

- **`npc-attack-dialog.mjs`** — All attack-type decisions in `_onRoll` now use a single `isMeleeAttack` flag derived from `npcAttackType` (which has the `|| 'melee'` fallback). Previously, `attribute` and `attackTypeLabel` were recalculated from `?.type?.startsWith('melee')` without a fallback, so any actor with missing or old-format damage data would show "ATAK DYSTANSOWY" and roll Edge instead of Might

### Fixed — NPC Damage Roll: "Ten typ obrażeń nie jest dostępny"

- **`npc-attack-dialog.mjs`**, **`npc-damage-dialog.mjs`**, **`roll-mechanics.mjs`** — Added defensive normalisation of `actor.system.damage` to handle both old object format (`{melee:{…}, ranged:{…}}`) and current `ArrayField` format before indexing by `attackIndex`; when TypeDataModel returned an empty array from the legacy format, `damageData` was `undefined` and the damage roll was blocked

### Fixed — NPC Damage Button: Wrong Actor ID in Chat Message

- **`npc-attack-dialog.mjs`** — Replaced `this.actor._stats.systemId` (system meta-ID, not actor ID) with `this.actor.id` in the `data-actor-id` attribute of the "Roll Damage" button in NPC attack chat messages; the button would previously fail to find the actor when clicked

### Added — NPC Attack Chat: Weapon Name in Header

- **`npc-attack-dialog.mjs`** — The attack type label in the NPC attack chat card now includes the weapon name from the NPC's damage row in parentheses (e.g. **ATAK WRĘCZ (Szpony)**); shown only when the name field is not empty

---

## [0.7.71] - 2026-05-28

### Fixed — Character Sheets Not Opening

- **`conan.mjs`** — Refactoring in v0.7.70 introduced a syntax error (extra closing brace `}`) in the `createActiveEffect` and `deleteActiveEffect` hooks; the variable `actor` was also left undefined after the `const actor = effect.parent` line was accidentally removed; both hooks are now corrected, restoring module load and character sheet functionality

---

## [0.7.70] - 2026-05-15

### Fixed — Corrupted Weapon Data (`"undefined"` string in DB)

- **Root cause removed** — all `selectOptions` objects in `item-sheet.mjs` converted from broken `[{value, label}]` array format to correct `{key: label}` plain-object format; Foundry's helper previously stored the literal string `"undefined"` in `weaponType`, `handedness`, `weaponSize`, `range`, `damage` fields for any weapon saved with the item sheet open
- **Damage dialog** (`damage-dialog.mjs`) — filter now normalises corrupted `weaponType` values (`"undefined"`, `"null"`, `""`) to `"melee"` before filtering equipped weapons; fixes weapons showing as *Unarmed / no weapon* in the damage roll dialog
- **Actor sheet equip toggle** (`actor-sheet.mjs`) — `_onToggleEquipped` auto-migrates corrupted weapon fields directly to the DB (via `updateEmbeddedDocuments`) before the equip / shield-check logic runs; fixes one-handed melee weapons being blocked by a shield due to `handedness = "undefined"`
- **Shield compatibility check** (`actor-sheet.mjs`) — `_canUseWeaponWithShield` normalises `weaponType`, `handedness`, `weaponSize` before comparison so weapons with legacy corruption are treated as `melee / one-handed / medium` correctly

### Fixed — Prone Status: Legacy `"conan-prone"` Effects

- Actors created before the prone-system migration could have a stuck *Leżenie* overlay (an `ActiveEffect` with `statuses: ["conan-prone"]`, the old custom status ID) that was invisible to all cleanup code checking for Foundry's built-in `"prone"` status
- All prone-effect filters in `_onToggleProne` (PC sheet, Minion sheet, Antagonist sheet), the Combat Tracker context-menu handler, and the `createActiveEffect` / `deleteActiveEffect` hooks now additionally match effects with the legacy `"conan-prone"` status — orphaned effects are cleaned up on the next prone toggle instead of accumulating

### Fixed — Dice So Nice Resilience

- All `game.dice3d.showForRoll()` calls in `roll-mechanics.mjs` and `stamina-effects.mjs` are now wrapped in `try / catch`; prevents unhandled promise rejections when the canvas is temporarily unavailable (e.g. during window resize)
- Affected functions: `rollAttribute`, `rollInitiative`, `rollSkill`, `rollMeleeDamage`, `rollThrownDamage`, `rollRangedDamage`, `spendStaminaToDamage`

### Fixed — Attribute Die Fallback (`"d6"`)

- `attack-dialog.mjs`: `|| 'd6'` fallback for missing attribute `die` value — prevents crash when an actor's attribute lacks an explicit die (e.g. antagonists / minions with incomplete data)
- `character.mjs`: `die` schema field marked `required: true`; `??=` changed to `||=` so that an empty string (`""`) also triggers the fallback to `"d6"`
- `antagonist.mjs`, `minion.mjs`: `attribute.die ||= "d6"` added in `prepareBaseData` — prevents NPC attack dialog crash for actors without explicit die values

---

## [0.7.65] - 2026-05-10

### Fixed — Weapon Data Model Migration & Actor Sheet Display

- **New weapon items** no longer crash when opened — fixed `Cannot convert undefined or null to object` error caused by `selectOptions` receiving `undefined` range/damage option lists
- **Weapon type, handedness and range** now display correctly on the actor sheet for both legacy items (pre-DataModel) and newly created ones
- **Range `[object Object]`** bug fixed for legacy weapons — `_prepareItems` now normalises raw `toObject()` data before passing it to the Handlebars template, converting the old `{value, long}` range object to a plain string
- Added fallback normalisation in `WeaponModel.prepareBaseData()` and `migrateData()` for empty-string fields (`weaponType`, `handedness`, `weaponSize`, `range`, `damage`) that bypass `StringField`'s `initial` value when the field already exists as `""`

### Added — Attack & Damage Dialog Weapon Awareness

- **Attack dialog** auto-detects the equipped weapon type and pre-selects the matching attack type (melee / ranged); the opposite option is greyed out and disabled when only one weapon type is equipped
- **Damage dialog** now disables (but still shows) the incompatible damage type after a successful attack:
  - Melee attack → *Ranged Damage* disabled
  - Ranged attack → *Melee Damage* disabled
  - Thrown and Sorcery damage are never disabled (too many situational exceptions)
- Applied consistently from all three call sites: attack-dialog chat button, stamina-boost chat button, and actor sheet roll-damage button

---

## [0.7.61] - 2026-05-06

### Added — Prone Status dla NPC (Miniony i Antagoniści)

- **Przycisk Leżenie** na kartach Miniona i Antagonisty (sekcja efektów, obok Unieruchomienia) — ikona falling.svg, działa identycznie jak u PC
- `system.prone: BooleanField` dodane do `MinionModel` i `AntagonistModel`
- Handler `toggleProne` w `ConanMinionSheet` i `ConanAntagonistSheet`
- Ikona statusu widoczna na tokenie i w Combat Trackerze (Foundry built-in `prone`)
- Hooki `createActiveEffect` / `deleteActiveEffect` — bidirectionalna synchronizacja dla NPC (brak ograniczenia do typu aktora)

### Fixed

- Naprawiono hook menu kontekstowego w Combat Trackerze — poprawna nazwa hooka `getCombatTrackerEntryContext` (poprzednio błędnie używano nieistniejącego `getCombatantContextOptions`)

---

## [0.7.6] - 2026-05-06

### Added — Prone Status (Leżenie)

- **Prone toggle button** on the character sheet defense section (falling icon, below Immobilized) — clicking toggles the prone state on/off
- **Prone indicator** next to Physical Defense value: shows `−1🗡 / +1🎯` to remind players of the active modifiers
- **Combat Tracker icon** — the falling SVG icon appears automatically for prone characters via Foundry's built-in status effect system
- **Token HUD sync** — toggling prone from the token status effects panel (right-click menu) now correctly updates `system.prone` on the actor and reflects immediately on the character sheet
- **Attack dialog aware** — both PC (`AttackDialog`) and NPC (`NPCAttackDialog`) dialogs detect if the target is prone:
  - Melee attacks: `−1` to effective Physical Defense (easier to hit a prone target)
  - Ranged / thrown attacks: `+1` to effective Physical Defense (harder to hit)
  - A **prone-warning banner** is shown inside the dialog when the modifier is active
  - Chat result shows the adjusted defense value with `(+1 prone)` / `(−1 prone)` suffix

### Technical

- `system.prone: BooleanField` added to `CharacterModel.defineSchema()`
- Foundry built-in status effect `"prone"` used (no custom ID needed); registered via `CONFIG.statusEffects` removed
- `Hooks.on("createActiveEffect")` / `Hooks.on("deleteActiveEffect")` in `conan.mjs` handle bidirectional sync between the token status panel and `system.prone`
- Button icon uses `filter: brightness(0)` CSS to make the white SVG visible on the light button background; golden tint when active
- Localised in **PL / EN / FR** (`CONAN.Attack.prone`, `CONAN.Attack.proneDescription`)

---

## [0.7.51] - 2026-04-27

### Changed — Foundry VTT v14 Compatibility Update

- Verified compatibility with **Foundry VTT v14**
- Updated `compatibility.verified` to `14` in `system.json`
- No breaking changes; the system continues to support Foundry v13

---

## [0.7.5] - 2026-04-10

### Added — Dynamic NPC Attack Slots

- **Dynamic attack rows for Minions and Antagonists** — attacks are no longer static melee/ranged fields; the sheet now shows a list of attack rows that can be freely added and removed
- **Add attack buttons** (`+ Wręcz` / `+ Dystansowe`) placed side by side at the bottom of the attacks section — create new rows pre-filled with the correct type
- **Remove attack button** (trash icon) on each row — removes that slot instantly without a confirmation dialog
- Attack rows support: name (text input), damage die (dropdown), modifier (number), type (melee/ranged) and roll/damage buttons
- Data stored as `ArrayField` in `MinionModel` and `AntagonistModel`; old object-format data is migrated automatically via `migrateData`

### Fixed — NPC Sheet Input Stability

- **Modifier input no longer adds a new attack** — the previous flat dot-notation update (`system.damage.0.modifier`) was incompatible with Foundry v13 `ArrayField`; now the entire array is rebuilt from the DOM and sent as one update
- **Trash button now works reliably** — `actor.system.damage` is a DataModel proxy, not a plain array; copy is now done via `JSON.parse(JSON.stringify(...))` to avoid proxy mutations
- **Attack name/die/modifier no longer disappears after typing** — stale DOM closure replaced with a live `this.element.querySelector('form')` call inside the async handler; safety guard added if form is detached
- **No lag/freeze while typing** — `actor.update()` called with `{ render: false }` to suppress full sheet re-render on each debounced save
- **N/A checkbox removed** — redundant with the delete button; removed from both templates, styles and form-reading logic
- **Scroll no longer cuts off add-buttons** — `.tab` now has `padding-bottom: 20px`

---

## [0.7.4] - 2026-04-03

### Fixed — NPC Sheet UX & Layout

- **Threat Engine accessible to players with Owner permission** — `createToken` hook now fires for any user who placed the token and has `OWNER` level on the actor, not only for the GM; enables companion/summoning mechanics where players own NPC tokens
- **NPC sheet vertical space** — reduced padding in attribute boxes, defense boxes, section headers, tab buttons and tab content area so the full sheet (including Threat Engine) fits on a 1080p screen without scrolling
- **Creature type select inline** — `creature-type-field` changed from `flex-direction: column` to `row`; the type dropdown now sits next to its label instead of below it
- **Header/tab padding** — `sheet-header` padding reduced (`15px → 8px 12px`), tab items padding reduced (`12px → 7px`), tab content padding reduced (`20px → 8px 12px`)
- **Textarea height on first open** — `auto-resize-powers` textareas now recalculate their height when the **Moce i Akcje Specjalne** tab is clicked (previously height was 0 because the tab was hidden during initial render); text is immediately visible without requiring the sheet to be closed and reopened
- **Minion sheet English suffixes** — all section headers, subtitle labels and creature type options now include the English translation (e.g. `ATRYBUTY / Attributes`, `Bestia / Beast`), matching the antagonist sheet style

---

## [0.7.3] - 2026-04-01

### Added — Threat Engine (Skala Zagrożenia)

A new system that automatically randomises NPC statistics when a token is placed on the scene, creating unique encounters without manual setup.

#### Minion Threat Engine

- Toggle per actor sheet (collapsible section, default open)
- Three tiers rolled at token placement: **Weak 50%** / **Strong 30% (+1)** / **Elite 20% (+2)**
- Bonus applies to **Physical Defense**, **Sorcery Defense**, and **Armor** simultaneously
- Token name receives a skull suffix: Strong → `💀`, Elite → `💀💀`
- Preview table in the sheet shows exact stat values for each tier based on current base stats

#### Antagonist Threat Engine

- Same collapsible section on the antagonist sheet
- Different probabilities and different tier icons: **Weak 70% ☠️** / **Strong 20% ☠️☠️** / **Elite 10% ☠️☠️☠️**
- Applies **only to unlinked tokens** — linked tokens represent unique bosses

#### Boss Support

- Linked antagonist tokens (bosses) are skipped by Threat Engine tier randomisation — their stats remain untouched
- Optional **Boss Icon** toggle: when enabled, the token name is wrapped with skull icons on placement: `💀Name💀`

#### Technical

- `MinionModel` and `AntagonistModel` gain `threatEngineEnabled` and `threatTier` fields (plus `bossIconEnabled` on antagonist)
- `module/helpers/threat-engine.mjs` — new helper with `applyThreatTier` and `applyAntagonistThreatTier` exports
- `Hooks.on("createToken", …)` — fires for GM only, once per placement
- Flag stored per token: `conan-the-hyborian-age.threatTier`
- Fully localised in **PL / EN / FR** — Polish UI uses "Skala Zagrożenia"

### Fixed — NPC Sheet Stability

- **`Object.entries` crash on new actors** — `npc-sheet.mjs` now defensively initialises attribute data before iterating, preventing a runtime crash when a freshly created Minion or Antagonist had no attributes stored yet
- **Disappearing attribute fields (minion/antagonist)** — `actor-minion-sheet.hbs` and `actor-antagonist-sheet.hbs` reworked so all attribute rows are always rendered, regardless of whether the data model already contains values
- **Character sheet crash on missing attribute** — `actor-sheet.mjs` now skips attributes that are absent from `system` instead of throwing on `undefined`
- **CSS — attribute inputs/selects always visible** — `actor-npc.css` gains explicit visibility rules for attribute `<input>` and `<select>` elements; previously they could collapse to zero-height in certain Foundry themes
- **PowerShell installer accidentally committed** — `PowerShell-7.6.0-win-x64.msi` removed from the repository history via `.gitignore` update

---

## [0.7.2] - 2026-03-11

### Refactored — Localization & Code Quality

- **Hardcoded strings in flex-dialog.mjs** — replaced 2 `ui.notifications.warn()` English strings with `game.i18n.localize()` calls; added `CONAN.FlexDialog.cannotParseDieFormat` and `CONAN.FlexDialog.missingDamageInfo` keys to all 3 language files (en/pl/fr)
- **actor-minion-sheet.hbs** — all hardcoded English `subtitle-label`, `defense-label` and section header texts replaced with `{{localize}}` calls (Minion, Creature Type, Physical Defence, Sorcery Defence, Threshold, Armor, Wounded, Melee DMG, Ranged DMG, Actions per Round, Attacks per Round, section header `/ English` suffixes removed, creature type `<option>` suffixes removed)
- **actor-character-sheet.hbs** — all hardcoded English `subtitle-label`/`subtitle-name` content replaced with `{{localize}}` calls (Initiative, Attack, Damage, Spellcasting, Flex Die, Stamina, Life Points, Actual, Max, Defense, Physical, Sorcery; Defence and Immobilized button title suffixes removed)
- **CLAUDE.md** — fixed unclosed code fence in section 6 StringField example; updated Podsumowanie luk table (all rows now ✅)

---

## [0.7.1] - 2026-03-11

### Fixed — Token Status Effects

- **Skull icon on token** — when an antagonist or minion is defeated, `actor.toggleStatusEffect("dead")` now replaces the direct `token.update({ overlayEffect })` call, which was unreliable in Foundry v13 (PIXI layering issue)
- **Blood (wounded) icon on minions** — when a minion takes damage below the elimination threshold the token receives the `wounded` status via `toggleStatusEffect`
- **Defence / immobilized / poisoned icons** — three new statuses (`conan-defence`, `conan-immobilized`, `conan-poisoned`) registered in `CONFIG.statusEffects`; every toggle in the character sheet, NPC sheet and poisoned dialog calls `toggleStatusEffect` — icons now visible directly on tokens
- **paralysis.svg** — removed XML declaration and DOCTYPE preamble (PIXI rejected the file); changed `fill` to black and added `stroke="#ffffff"` with `paint-order="stroke fill"` — icon visible on both light sheet backgrounds and dark token backgrounds

### Fixed — Fight for Life

- **No death icon after failed Fight for Life** — after a failed Grit roll the system now calls `toggleStatusEffect("dead", true)`, applying the skull overlay on the token and updating the combat tracker
- **Failed Fight for Life triggered repeatedly** — an unconscious character (`status: unconscious`) no longer receives another Fight for Life prompt on a subsequent hit; the attack immediately applies `dead` instead
- **Unconscious target defence = 0** — both attack dialogs (`attack-dialog.mjs`, `npc-attack-dialog.mjs`) check `statuses.has("unconscious")`; if the target is unconscious the attack difficulty drops to 0 (every attack hits automatically)
- **Unconscious character cannot trigger Fight for Life again** — when an unconscious character is hit the chat message shows a skull banner instead of the Fight for Life button
- **Fight for Life chat layout** — `flex-effect-notice` moved outside `dice-section` (previously caused a CSS layout break)
- **`unconscious` status after a successful Fight for Life** — after a successful Grit roll the character receives the unconscious status via `toggleStatusEffect`
- **`unconscious` status after Flex conversion during Fight for Life** — `FlexEffectDialog.applySuccessEffect()` checks the `isFightForLife` flag and applies `unconscious`

### Added — ConanSocket

- **`ConanSocket.requestToggleStatusEffect()`** — new method; if the caller is the GM it acts directly; if a player it emits a socket event which the GM processes; supports both linked and unlinked tokens

---

## [0.7.0] - 2026-03-11

### Changed — Architecture (Breaking)

- **Full TypeDataModel migration** — all six document types now have dedicated `TypeDataModel` classes in `module/models/`:
  - Items: `WeaponModel`, `ArmorModel`, `SkillModel`, `SpellModel` (extending `BaseItemModel`)
  - Actors: `CharacterModel`, `MinionModel`, `AntagonistModel`
  - Registered in `CONFIG.Item.systemDataModels` / `CONFIG.Actor.systemDataModels`
- **`PoisonEffectsModel`** — new shared `DataModel` in `module/models/shared/poison-effects.mjs`
  - Replaces three identical `SchemaField` blocks duplicated across every actor model
  - Embedded via `EmbeddedDataField(PoisonEffectsModel)` in each actor TypeDataModel
  - Exposes getters: `attributePenalty`, `rollPenalty`, `lifeDrain`, `staminaLocked`, `flexDieLocked`, `isAnyActive`
- **`template.json` reduced** — legacy per-type schemas removed; file now contains only `Actor.types` / `Item.types` declarations; all field definitions live exclusively in TypeDataModel classes
- **`WeaponModel.damage`** changed from `SchemaField({dice, bonus, type})` to `StringField({ initial: "1d6" })` — flat string format consistent with UI and roll formulas; `migrateData()` converts old object format automatically
- **`CharacterModel.prepareDerivedData()`** — full derivation logic moved out of `actor.mjs` into the model: attribute modifiers, effective values, LP max formula, physical/sorcery defense

### Fixed

- **`Item.roll()` crash** — `item.mjs` accessed `this.system.damage.dice` which is now a `StringField`; fixed to use `this.system.damage` directly
- **Weapon damage displaying `[object Object]`** — caused by `SchemaField({dice,bonus,type})` receiving a flat string from the UI; fixed by the `StringField` migration
- **Might not applied to melee damage from stamina-effects** — `stamina-effects.mjs` was routing all weapon damage through `rollWeaponDamage` (no Might adder); now correctly routes to `rollMeleeDamage` / `rollThrownDamage` / `rollRangedDamage`

### Removed (Code Cleanup)

- **`rollWeaponDamage`** — exported but never imported anywhere; removed (~170 lines of dead code)
- **`_prepareNpcData()`** — empty `@deprecated` stub in `actor.mjs`; removed
- **Local `debounce()` function** in `npc-sheet.mjs` — replaced with `foundry.utils.debounce()`
- **Compat-checks `{{#if weapon.system.damage.dice}}`** in `damage-dialog.hbs` and `actor-character-sheet.hbs` — obsolete after `StringField` migration; removed
- **`foundry.utils.duplicate()`** calls in `tale.mjs` (3×) — replaced with `foundry.utils.deepClone()`
- **`Dialog` (V1) in `starting-skills-dialog.mjs`** — migrated to `DialogV2.wait()` + native DOM (removed jQuery `.find()` usage)

---

## [0.0.64] - 2026-03-07

### Changed

- **"Recovery" label moved above buttons in the Tale dialog**
  - Section header (bed icon + label) is now rendered in a separate row above the "+1 Rest" and "Respite" action buttons, preventing the Respite button from overflowing the dialog window

- **Respite resets Recovery uses to 2/2**
  - After executing Respite, each active player character's Recovery use counter is restored to the maximum (2)
  - The reset is broadcast via socket to all connected clients

- **Chat message icon colours for Respite**
  - Heart icon (LP restored to max) — red, consistent with the Rest chat message
  - Bolt icon (Stamina restored to Grit) — blue, consistent with the Rest chat message
  - Vial icon (poison effects cleared) — green

---

## [0.0.63] - 2026-03-07

### Added

- **"+1 Recovery" button in the GM Tale dialog**
  - New button in the Recovery section header — increments the Recovery use counter by 1 (up to max 2) for all active player characters at once
  - State is immediately synchronised via socket to player views

- **Respite button in the GM Tale dialog**
  - New button next to "+1 Recovery" — executes a full Respite for all active player characters at once
  - Effects: LP → max, Stamina → Grit, deactivate Defence, remove Immobilized, clear poison effects
  - A chat message is generated per character listing all applied effects

- **XP award on Respite**
  - Clicking Respite opens a DialogV2 prompting the GM for a number of XP to award
  - Each active player character receives the entered XP amount (`system.experience.value += n`)
  - An XP entry appears in the per-character chat message (only when XP > 0)
  - The dialog is styled to match the Tale dialog theme

### Fixed

- **Dice So Nice animations not visible to GM**
  - When a player rolled, the GM did not see the 3D dice animation
  - Cause: the third argument of `showForRoll()` (`synchronize`) was `false` or omitted in all call sites
  - Fix: `showForRoll(..., true)` in `roll-mechanics.mjs`, `spellcasting-dialog.mjs`, `npc-attack-dialog.mjs`, `roll-sorcery-damage.mjs`, `conan.mjs`

- **Roll result notification always in English**
  - The blue "X rolled Y" notification displayed to the GM appeared in English regardless of the game language
  - Added `CONAN.Notifications.rolledResult` key to en/pl/fr language files
  - `socket.mjs` `_handleRoll` now uses `game.i18n.format()`

---

## [0.0.62] - 2026-02-23

### Fixed

- **Ranged damage dice fallback**
  - `rollRangedDamage()` incorrectly fell through to a hardcoded `1d6` when `system.damage` is stored as a plain string (e.g. `"1d8"`) rather than an object with a `.dice` field
  - Fixed: `weapon.system.damage?.dice || weapon.system.damage || "1d6"` — now consistent with `rollMeleeDamage` and `rollThrownDamage`
  - Affected all ranged weapons (e.g. Long Bow showed `1d8+2` in dialog but rolled `1d6+2`)

- **Double recovery on Rest (Odpoczynek)**
  - When two users with the GM role were both active, a player's Rest request was processed twice: both GM clients satisfied `if (game.user.isGM)`, resulting in double healing, double Stamina gain and two chat messages
  - Fixed in `socket.mjs` and `tale.mjs`: only the **first active GM** (`game.users.find(u => u.isGM && u.active)`) now executes `_decrementRecovery()`

---

## [0.0.61] - 2026-02-20

### Added

- **Flex Die Dynamic Colorset (Dice So Nice)**
  - New `module/helpers/dice-utils.mjs` — utility for computing contrast-aware flex die colorset
  - Two custom colorsets registered at startup: `conan_flex_dark` (dark body + gold pips) and `conan_flex_light` (cream body + crimson pips)
  - `getFlexDieColorset()` reads the player's DSN background colour, computes relative luminance and selects whichever colorset provides the strongest contrast
  - Applied to all flex die rolls: attack dialog, sorcery fixed/custom/wits damage

- **Combat Tracker Status Icons**
  - **Wounded** icon (`wounded.svg`) displayed in the combat tracker for all minion actors with `wounded` status
  - **Poisoned** icon (`Poisoned.svg`) displayed for all actor types with active poison effect
  - Both icons use distinct colour filters; overflow clipping fixed so icons are fully visible in sidebar and popout tracker

### Fixed

- **Token HP Bar — native Foundry support for all actor types**
  - Renamed `lifePoints.actual` → `lifePoints.value` for character actors throughout the system
  - Foundry now natively recognises `{ value, max }` and shows the HP bar with editable max in token configuration
  - Removed the `getBarAttribute` override hack from `actor.mjs` (no longer needed)
  - Backward-compat migration: existing characters with `lifePoints.actual` are automatically converted to `lifePoints.value` on first load
  - `system.json` `primaryTokenAttribute` updated to `lifePoints.value`

- **Antagonist Life Points as Object**
  - `lifePoints` for antagonists changed from a scalar value to `{ value, max }` object in `template.json`
  - Existing antagonists with scalar `lifePoints` are automatically migrated to the new format on load
  - Token HP bar now works for antagonists identical to characters

- **Fight for Life — triggers from NPC damage**
  - Fight for Life dialog now correctly triggers when an NPC/antagonist attack reduces a character's HP to 0
  - Previously only triggered via the poison drain path

- **Winds of Fate layout**
  - "Winds of Fate" message moved outside the dice flex row into a standalone `.winds-of-fate-banner` element
  - No longer causes layout issues with the dice section in fight-for-life chat cards

- **Dice So Nice flex die 3D display**
  - Removed hardcoded `colorset: "bronze"` override passed directly to `showForRoll`
  - Flex die colorset is now embedded in the roll formula label; 3D rendering uses the correct player-aware colorset
  - Fixed crash when `flexRoll` was null but `showForRoll` was still called for it

- **v13 Compatibility — DOM API**
  - `target.sheet.element.find(...)` replaced with `target.sheet.element.querySelector(...)` in damage application
  - Fixes `find is not a function` error in Foundry v13 (jQuery removed)

### Changed

- `module/helpers/attack-dialog.mjs` — flex die roll now uses `getFlexDieColorset()` label; removed manual `colorset` override in `dice3d.showForRoll`
- `module/helpers/roll-sorcery-damage.mjs` — same flex die improvements across all three sorcery damage functions
- `module/conan.mjs` — poison drain unified to single `system.lifePoints.value` path for both character and antagonist

### New Files

- `module/helpers/dice-utils.mjs` — Dice So Nice colour utilities: `_hexToRgb`, `_relativeLuminance`, `getFlexDieColorset`
- `styles/partials/poisoned-effects.css` — `.winds-of-fate-banner` style (dark red gradient, standalone row below dice)

---

## [0.0.60] - 2026-02-19

### Added

- **Recovery Section in the Tale dialog**
  - GM sees all currently connected players with their characters
  - Player sees only their own character
  - Bed icon button (🛏) with tooltip — 2 uses per tale, resets on Tale End
  - Use counter displayed as a badge on the button
- **HP Display in Recovery Section**
  - `actual / max` text with live updates via `updateActor` hook
  - Animated health bar: red→orange→yellow→green gradient; green shrinks first as HP drops; CSS `transition: width 0.4s ease`
- **Recovery Mechanics**
  - HP < max: restores `ceil(max / 2)` Life Points (capped at max) + 1 Stamina
  - HP = max: only +1 Stamina, no healing
  - Styled chat message with HTML: header with character name, row with recovered LP (or "full HP" info), row for `+1 Stamina`
  - Chat message localized in PL / EN / FR
- **Tale dialog — auto-restore on F5**
  - GM: dialog reopens automatically after page reload if a tale was active
  - Player: player view opens automatically and stays frozen waiting for GM's Start signal
  - Default dialog position: `left: 15, top: 450`

### Fixed

- **Timer sync after F5**
  - Player no longer starts the timer independently after F5 — always waits for `taleStart` socket from GM
  - `taleSync` now carries a `running` flag so players joining mid-tale correctly start or stop their local ticker
- **Multiplayer — GM dialog refresh**
  - `userConnected` hook (replacing the incorrect `updateUser`) calls `render({ force: true })` on the GM dialog when a player joins or leaves the session
  - `setTimeout(..., 0)` defers auto-render after `ready` until Foundry DOM is fully initialized (fixes `Cannot read properties of null (reading 'offsetWidth')`)
- **Player dialog width**
  - `TalePlayerDialog` widened to 400px (was 360px) — character name always fully visible

### Removed

- **Dead code**
  - `health` and `power` fields removed from the base template in `template.json` (never used)
  - `templates/actor/parts/actor-header.hbs` deleted (the only file referencing the removed fields)

### New Files

- `module/helpers/tale.mjs` — `TaleDialog` (GM) and `TalePlayerDialog` (player) classes with full timer and Recovery logic
- `templates/dialogs/tale-dialog.hbs` — GM dialog template
- `templates/dialogs/tale-player-dialog.hbs` — player dialog template
- `styles/tale.css` — styles for both dialogs, Recovery section, and chat message

---

## [0.0.59] - 2026-02-18

### Added

- **System Opowieści (Tale Timer)**
  - Nowe okno `Opowieść` dostępne dla GM z paska narzędzi (ikona zwoju)
  - Licznik czasu HH:MM:SS z przyciskami Start / Pauza / Koniec Opowieści
  - Stan timera trwały między sesjami (zapisywany w `game.settings`, world scope)
  - Przy starcie: zapisywany epoch timestamp; backup co 5s; synchronizacja z graczami co 15s
  - Przy pauzie/stopie: naliczone sekundy zapisane, timestamp zerowany
- **Widok gracza – tylko do odczytu**
  - `TalePlayerDialog` otwiera się automatycznie po otrzymaniu socketu `taleStart`
  - Pokazuje nazwę opowieści i bieżący czas (synchronizowany z GM)
  - Zamykany automatycznie po `taleStop`
- **Komunikacja przez socket**
  - Eventy: `taleStart`, `talePause`, `taleStop`, `taleSync`, `taleNameUpdate`
  - Handler w `socket.mjs` kieruje eventy do `TaleDialog.handleSocketEvent()`

---

## [0.0.58] - 2026-02-16

### Fixed

- **NPC Name Validation**
  - Fixed validation error when clearing NPC name field ("name: may not be undefined")
  - Name field now reverts to previous value if cleared, preventing empty names
  - Applies to both Minion and Antagonist actor sheets
  - Changes reflected in sidebar after name update

## [0.0.57] - 2026-02-16

### Fixed

- **Weapon Range Display Bug**
  - Fixed `[object Object]` display issue for weapon range on character sheets
  - Changed `range` field from object `{value: 0, long: 0}` to string in template.json
  - Added automatic migration in item.mjs for existing weapons with old format
  - Range now correctly displays localized values:
    * Melee: "Zwarcie" (Touch)
    * Thrown: "Bliski/1 Obszar" (Close/1 Zone)
    * Ranged Light/Medium: "Średni/3 Obszary" (Medium/3 Zones)
    * Ranged Heavy: "Odległy/8 Obszarów" (Distant/8 Zones)
  - All existing weapon items automatically migrated on load

## [0.0.56] - 2026-02-16

### Added

- **Life Points Adjustment System**
  - Added `lifePoints.adjustment` field to track manual modifications (e.g., +3 from skills, items)
  - Automatic calculation now uses formula: `origin_base + (2 × effectiveGrit) + adjustment`
  - Allows manual editing of max life points while preserving poison penalty effects
  - Backward compatibility migration for existing characters in `prepareBaseData()`

### Changed

- **Life Points Maximum Calculation**
  - Restored automatic recalculation to account for poison effect #1 (Grit penalty)
  - Manual changes now update `adjustment` field instead of directly setting max
  - System preserves manual bonuses (e.g., from skills) while applying poison penalties
  - Example workflow:
    * Character created: 42 max LP (base 32 + Grit 5×2)
    * Skill acquired: manually set to 45 → adjustment = +3
    * Poison activated: effectiveGrit = 4 → max = 32 + 8 + 3 = 43 LP
    * Poison removed: effectiveGrit = 5 → max = 32 + 10 + 3 = 45 LP

- **UI Logic Refactoring**
  - Moved `life-injured` condition from hardcoded Handlebars to JavaScript
  - Added `lifePointsActual` to `valueChanges` in `_prepareValueComparisons()`
  - Cleaner template with consistent pattern: `class="life-actual {{valueChanges.lifePointsActual}}"`
  - All visualization logic now in CSS, presentation logic in JavaScript

### Fixed

- **Poison Effect #1 Integration**
  - Fixed issue where poison attribute penalty didn't affect max life points
  - Grit penalty (-1) now properly reduces max LP by 2 points during poisoning
  - Manual modifications preserved across poison activation/deactivation cycles

## [0.0.55] - 2026-02-09

### Added

- **Poison Effect #1 - Attribute Penalty System**
  - Implemented poison effect #1: -1 penalty to all four attributes (Might, Edge, Grit, Wits)
  - All attribute-based rolls now use `effectiveValue` (base value minus poison penalty)
  - Visual indicators on character sheets:
    * Pulsing green skull icon next to poisoned attributes
    * Green-tinted attribute input fields when poisoned
    * CSS animations with poison-themed color (#15a20e)
  - Poison warnings in roll dialogs showing attribute penalty information
  - Chat messages highlight poisoned attribute values in calculations (green highlighting)
  
- **Automatic Derived Stat Recalculation**
  - Maximum Life Points now automatically recalculate based on Grit attribute
    * Formula: origin_base + (2 × effectiveGrit)
    * Accounts for poison penalties (effect #1) and attribute increases from leveling
  - Physical Defense automatically recalculates based on Edge attribute
    * Formula: max(effectiveEdge + 2, 5)
    * Includes Defence bonus (+2 when active)
  - Sorcery Defense automatically recalculates based on Wits attribute
    * Formula: max(effectiveWits + 2, 5)
  - All derived stats update immediately when:
    * Attributes change (character development/leveling)
    * Poison effect #1 is activated/deactivated
    * Defence or Immobilized status changes

- **Enhanced Combat Status Integration**
  - Defence (+2 physical defense) now integrates with automatic recalculation
  - Immobilized (defense = 0) properly overrides all other defense modifiers
  - Status flags (defenceActive, immobilized) now control derived data instead of direct value modification
  - Prevents conflicts between manual adjustments and automatic calculations

### Changed

- **Character Data Preparation**
  - Added `effectiveValue` field to all attributes (accounts for poison penalty)
  - Added `isPoisonedAttributes` flag to attributes for UI indication
  - Modified `_prepareCharacterData()` to calculate effective values first
  - Modified `_prepareNpcData()` to support minion and antagonist types (fixed type check bug)
  - Health max calculation updated to use Grit instead of Might
  - Defense calculations moved from sheet handlers to `prepareDerivedData()` for consistency

- **Roll Mechanics Updates**
  - All roll functions updated to use `effectiveValue || value` pattern:
    * `rollAttribute()` - attribute tests
    * `rollMeleeDamage()` - melee damage rolls

- **CSS Organization Improvements**
  - Consolidated all poison effect styles into `poisoned-effects.css` for better maintainability
  - Moved poison arrow indicator styles from `conan.css` and `actor-npc.css` to `styles/partials/poisoned-effects.css`
  - Eliminated duplicate `@keyframes poison-arrow-pulse` definitions
  - Centralized all poison-related visual effects (borders, backgrounds, arrows, animations) in dedicated file
    * `rollThrownDamage()` - ranged damage rolls
    * `rollWeaponDamage()` - weapon damage with might bonus
  - Chat message templates enhanced with `.poisoned-value` CSS class
  - NPC attribute test function (`rollNPCAttribute`) updated with poison support

- **Dialog Context Enhancements**
  - Attack dialog now passes `isPoisonedAttributes` to template
  - Difficulty dialog shows attribute penalty warnings
  - NPC attack dialog updated with effectiveValue usage
  - NPC damage dialog uses effectiveValue for brawn calculation
  - NPC difficulty dialog enhanced with attribute penalty warnings

- **Visual Styling**
  - Added `.poisoned-attribute` class for tinted input fields
  - Added `.poison-skull-pulse` animation (2s cycle)
  - Added `.poisoned-value` class for calculation highlighting in chat
  - Added `.poison-arrow-indicator` element for down arrow (↓) inside attribute circle
    * Implemented as real HTML `<span>` element (pseudo-elements don't work on `<input>`)
    * Positioned with `.attribute-circle-wrapper` for proper layout
    * Green pulsing animation matching poison theme
  - Roll chat CSS updated with effect-specific comments:
    * Effect #1 styles: `.calc-part.poisoned-value` (calculation highlighting only)
    * Effect #2 styles: `.dice-roll.poisoned-attribute`, `.die-result.poisoned` (dice box highlighting)

### Fixed

- **NPC Type Detection Bug**
  - Fixed `_prepareNpcData()` checking for nonexistent "npc" type instead of "minion"/"antagonist"
  - NPC attributes now correctly calculate effectiveValue with poison penalties
  - NPC roll mechanics now properly apply poison effect #1
  - Visual poison indicators now work for all NPC types

- **Sheet Handler Conflicts**
  - Removed direct defense value manipulation from `_onToggleDefence()` handlers
  - Removed direct defense value manipulation from `_onToggleImmobilized()` handlers
  - Sheet handlers now only toggle status flags, letting `prepareDerivedData()` handle calculations
  - Prevents defense value conflicts between different systems (poison, Defence, Immobilized, attribute changes)

### Technical Details

- **Architecture Changes**
  - Centralized derived stat calculation in `prepareDerivedData()` lifecycle method
  - Separation of concerns: sheet handlers manage flags, data preparation calculates values
  - Consistent use of `effectiveValue` throughout codebase for poison-aware attribute access
  - CSS organization improved with clear documentation of effect-specific styles

- **Localization**
  - Added "attributePenalty" key: "Kara do atrybutów przez truciznę" (PL), "Attribute penalty from poison" (EN), "Pénalité d'attribut du poison" (FR)
  - Added "toAttributes" key: "do wszystkich atrybutów" (PL), "to all attributes" (EN), "à tous les attributs" (FR)

## [0.0.54] - 2026-02-03

### Fixed

- **Stamina-Enhanced Attack Damage Display**
  - Fixed error when dealing damage after converting a failed attack to success using stamina
  - Damage messages after stamina-enhanced attacks now display with proper CSS styling
  - Added support for damage modifier parameter in `rollWeaponDamage` function
  - Damage chat messages now show formatted components breakdown (weapon damage, bonus, modifier)
  - Consistent styling across all damage message types with "Deal Damage" button
  - Fixed parameter passing issue where weaponId string was sent instead of weapon object

## [0.0.53] - 2026-01-16

### Added

- **Poison Effect Multipliers - Stackable Poison System**
  - Effect #2 (Roll Penalty) and Effect #3 (Life Drain) now support multipliers (x1, x2, x3, etc.)
  - Inline multiplier controls (+/-) next to effect names in poison dialog
  - Multiplier badges on character sheets showing current multiplier level (x2, x3, etc.)
  - Multipliers apply correctly to all roll types: attribute tests, initiative, attacks, damage, spellcasting
  - Visual indicators with pulsing animations for multiplied poison effects
  
- **Combat System Enhancements**
  - Poison life drain automatically applied at start of each combat round (multiplied by effect #3 multiplier)
  - "Defeated" status for antagonists reaching 0 Life Points
  - "Fight for Life" mechanic for player characters at 0 LP (Grit test against difficulty 8)
  - Combat tracker properly uses base actor for poison calculations (supports linked/unlinked tokens)
  
- **Initiative System Improvements**
  - Initiative rolls from combat tracker now correctly apply poison penalties
  - Initiative dialog shows poison warning with actual multiplier value
  - Enhanced initiative chat messages with three-line layout:
    * Line 1: Dice results (Edge die + Flex die for players, Edge die + Edge value for NPCs)
    * Line 2: Calculation breakdown with all components including poison penalty
    * Line 3: Final initiative result prominently displayed
  - Dice displayed in boxes side-by-side matching other roll types

### Changed

- All poison penalty calculations now use actual multiplier values instead of hardcoded -1
- All roll dialogs (difficulty, initiative, attack, damage, spellcasting) display correct multiplier in warnings
- All chat messages show accurate poison penalty in calculations (e.g., -3 instead of -1)
- NPCDifficultyDialog now receives actor parameter for proper poison status detection
- Initiative dice layout uses flex-wrap for better responsiveness
- Attack roll calculation components use flex-wrap to prevent overflow with long penalty values

### Fixed

- Fixed multipliers showing as -1 in all contexts (11+ locations updated)
- Fixed poison penalty not applying in initiative rolls from combat tracker
- Fixed NPC damage rolls not applying poison penalty correctly
- Fixed NPC dialog not showing poison information before rolls
- Fixed attack roll components overflowing chat window with focused attack + poison penalty
- Fixed initiative chat message layout for better clarity and visual hierarchy

### Technical

- Added effect2Multiplier and effect3Multiplier to actor.system.poisonEffects
- Updated rollAttribute, rollInitiative, rollWeaponDamage, rollNPCDamage with multiplier support
- Updated all dialog contexts to include poisonMultiplier variable
- Updated all Handlebars templates to display {{poisonMultiplier}} instead of hardcoded values
- Added multiplier-controls-inline CSS for +/- buttons (24x24px, inline layout)
- Added poison-multiplier badge styles with multiplier-pulse animation
- Enhanced .calculation CSS with flex-wrap for responsive layout
- Enhanced .initiative-dice-line CSS with flex-wrap and white-space: nowrap
- Combat.rollInitiative override uses base actor: game.actors.get(combatant.actor.id) for linked tokens
- All sorcery damage functions include poison multiplier in chat output

## [0.0.52] - 2026-01-14

### Added

- Poison effect #2 (Roll Penalty) support for magic attacks and sorcery damage
  - Magic attack button shows pulsing green glow when effect #2 active
  - Poison warning banner in spellcasting dialog with skull icon
  - -1 penalty applied to magic attack rolls (Wits-based)
  - -1 penalty applied to all sorcery damage rolls (Wits die, custom die, fixed value)
  - Skull icon and penalty visualization in chat messages
  - Flex die disabled state properly shown in magic attack/damage messages

### Changed

- Spellcasting dialog now displays isPoisoned context for effect #2
- Magic attack rolls include poisonPenalty in total calculation
- All three sorcery damage functions (rollSorceryWitsDamage, rollSorceryCustomDieDamage, rollSorceryFixedDamage) apply poison penalty
- Chat messages for magic attacks show poison skull and penalty breakdown

### Fixed

- Magic attacks were missing poison effect #2 implementation (now consistent with physical attacks)
- Sorcery damage was not affected by poison penalty (now applies -1 like other damage types)
- Flex die disabled state not properly visualized in magic attack messages

### Technical

- Added poisonPenalty variable to _performMagicAttackRoll function
- Added isPoisoned flag to spellcasting dialog context
- Modified all three sorcery damage functions to include poison penalty
- Added poison penalty to damage formulas: `formula = "..." + poisonPenalty`
- Added conditional poison skull icons and penalty display in chat templates
- Added poisoned-penalty-button class to spellcasting button in character sheet

## [0.0.51] - 2026-01-09

### Added

- Poison effect #2: Roll Penalty system - applies -1 penalty to all rolls when active
  - Penalty applies to: attribute tests, initiative rolls, attack rolls, damage rolls
  - Visual skull icons appear on all affected roll buttons
  - Poison warning banners in roll dialogs (attack, difficulty, initiative)
  - Chat messages display skull icon and -1 penalty in roll calculation
- Poison effect counter badge for NPC sheets (minion and antagonist)
- Life Drain effect (effect #3) disabled for Minions as they don't have life points

### Changed

- Fixed poison button behavior for NPCs - now always opens dialog like character sheet
- Fixed Handlebars context issue - use @root.system in attribute loops for proper poison effect detection
- NPC sheets now properly show poison effect counter badge (not just on hover)
- Minions cannot select Life Drain poison effect (checkbox disabled and option grayed out)
- Enhanced poison effect dialog with disabled state styling for unavailable options

### Technical

- Added poison penalty logic to all roll functions in roll-mechanics.mjs
- Added isPoisoned context flag to all roll dialogs
- Modified difficulty-dialog.mjs and initiative-dialog.mjs to accept actor parameter
- Added debug logging removed after verification
- Fixed _onTogglePoisoned in both minion and antagonist sheets
- Added isMinion context flag to poisoned-dialog.mjs
- Added CSS styles for disabled poison options with strikethrough effect
- Added notAvailableMinion translation key in PL/EN/FR

## Versions 0.0.46 - 0.0.50 Summary (2026-01-02 to 2026-01-09)

### Major Features Implemented

- **Poison Effects System**: Complete 5-effect poison system for player characters
  - Configurable poison dialog with checkbox selection (effects 1-5)
  - Poison status toggle button with pulsing green glow animation
  - Badge counter showing number of active effects (1-5)
  - Chat notifications for poison status changes
  - Full localization support (PL/EN/FR)
- **Poison Effect #4: Stamina Lock**: Comprehensive stamina spending prevention
  - Grayed out stamina section with animated green glow
  - Disabled stamina input field and "Spend" button
  - Pulsing skull icon next to "Stamina" subtitle
  - Blocks: manual editing, spend dialog, damage boosts, roll boosts, massive damage, spellcasting
- **Poison Effect #5: Flex Die Lock**: Complete flex die usage prevention
  - Grayed out flex die section with green gradient background
  - Disabled flex die select with green-tinted background
  - Pulsing skull icon next to "Flex Die" subtitle
  - Flex die cannot trigger flex effect when locked
  - Initiative roll messages with animated orange pulse effect
- **Socket-Based Permission System**: Player-to-GM actor update delegation
  - Players can deal damage to enemies without permission errors
  - `requestActorUpdate()` socket method for privileged operations
  - Automatic GM routing for actor updates
  - Works for all NPC types (characters, antagonists, minions)
- **Item Independence System**: Per-actor equipped status for weapons/armor
  - Weapons and armor from Items sidebar create independent copies
  - Each actor has separate equipped state for same item
  - Prevents global equipped status sharing across characters

### Technical Improvements

- **Poison System Architecture**:
  - `PoisonedDialog` class extending `ApplicationV2` with `HandlebarsApplicationMixin`
  - Added `poisoned` boolean and `poisonEffects` object (effect1-effect5) to actor data
  - Comprehensive poison checks in stamina/spellcasting systems
  - New files: `poisoned-dialog.mjs`, `poisoned-dialog.hbs`, `poisoned-effects.css`
- **Socket System Enhancement**:
  - `requestActorUpdate()` method for player-initiated actor updates
  - `_handleActorUpdateRequest()` GM-only handler
  - Proper token/actor distinction (`targets[0].document` vs `targets[0].actor`)
  - Fixed duplicate case statement in socket switch
- **Item System Refactoring**:
  - Modified `_onDropItem` to handle weapons/armor with copy creation logic
  - `_onToggleEquipped` uses `actor.updateEmbeddedDocuments()` for actor-specific updates
  - Duplicate item check prevents multiple copies with same name
  - Embedded document architecture ensures per-actor item state

### UI/UX Improvements

- **Visual Poison Indicators**:
  - Pulsing green glow animations for active poison effects
  - Skull icons for stamina/flex die locks
  - Animated gradient backgrounds for locked sections
  - Badge counter on poison toggle button
- **Improved CSS Organization**:
  - Moved initiative roll styles from poisoned-effects.css to roll-chat.css
  - Added `.flex-locked` CSS class for visual indication
  - Enhanced locked state visibility with green coloring
- **Notification System**:
  - Item added notifications with localization
  - Poison status change chat messages
  - Visual feedback for system state changes

### Bug Fixes

- Fixed permission errors during NPC damage application by players
- Fixed equipped status being shared globally across actors for same item
- Fixed "User lacks permission to update Actor" errors
- Fixed item equipped state affecting all characters instead of per-actor
- Fixed NPC damage application not working for owned minions

### Localization

- Added poison-related translation keys in PL/EN/FR
- Added `CONAN.Notifications.itemAdded` localization key
- Added `flexDieLocked` translation key in all languages
- Full poison dialog and UI element translations

## Versions 0.0.42 - 0.0.45 Summary (2025-12-12 to 2026-01-01)

### Major Features Implemented

- **Multiplayer Permission System**: Complete socket-based delegation for player actions
  - Players can deal damage to enemies without "User lacks permission" errors
  - Token and Combatant updates routed through GM via socket system
  - Seamless combat experience for Player and Trusted Player roles
  - Automatic GM delegation for privileged operations
- **Wounded Status Effect for Minions**: Native Foundry status effect integration
  - Custom red blood drop icon for wounded minions
  - Automatic token synchronization when checking "ranny" checkbox on sheets
  - Consistent display across tokens, combat tracker, and status effects panel
  - Manual toggle available from token's status effects menu
- **NPC Sheet Text Editing Overhaul**: Complete responsiveness restoration
  - Fixed freezing issues when editing weapon names, damage values, power descriptions
  - Debounced form handling (500ms delay) prevents constant re-rendering during typing
  - Textarea auto-resize with proper min/max height respect
  - No more text cutoff or focus loss during editing
- **Origin Ability Stamina Option**: 4th stamina spend option for character special powers
  - "Activate Origin Ability" added to stamina spending dialog
  - Full localization in English, Polish, and French
  - Integrated with existing stamina spend system

### Technical Improvements

- **Socket System Architecture**: Unified permission delegation model
  - `requestTokenUpdate()` - Players request token updates through GM
  - `requestCombatantUpdate()` - Players request combatant updates through GM
  - `_handleTokenUpdate()` - GM-only handler for token update requests
  - `_handleCombatantUpdate()` - GM-only handler for combatant update requests
  - All damage application now uses socket methods instead of direct updates
- **Status Effect System Integration**: Native Foundry implementation
  - Wounded status registered in CONFIG.statusEffects during initialization
  - `_onToggleWounded` method uses `actor.toggleStatusEffect("wounded")`
  - CSS filters disabled for wounded/immobilized icons to preserve colors
  - Removed duplicate icon rendering - now uses native status effect system
- **NPC Form Handling**: Custom ApplicationV2 form processing
  - `_setupNPCFormHandling()` method bypasses parent's auto-submit
  - Text inputs use 'input' event with debounce + 'blur' for immediate save on exit
  - Numeric fields and selects save immediately for responsive feel
  - `_isUpdating` flag prevents re-render loops during form updates
  - Textarea auto-resize: `Math.max(minHeight, Math.min(scrollHeight + 2, maxHeight))`
- **CSS Cleanup**: Removed non-existent background image references
  - Fixed 404 errors for missing parchment.webp and parchment.jpg
  - Custom icon styling for wounded (#dc143c red) and immobilized (black)

### UI/UX Improvements

- **Enhanced Readability at 1440p**: Increased font sizes across NPC and character sheets
  - NPC powers & special actions: 14px → 15px
  - Player biography & notes: 14px → 15px
  - Skill descriptions: 13px → 14px
  - Weapon/armor stipulations: 14px → 15px
- **Improved Textarea Behavior**: Intelligent overflow and resize
  - Empty/small content maintains comfortable minimum height (80px)
  - Growing content expands automatically without cutting text
  - Large content shows scrollbar only when exceeding max-height (300-400px)
  - No manual resizing needed - fully automatic
- **Status Effect Visual Consistency**: Color-coded status icons
  - Wounded displays in crimson red across all UI contexts
  - Immobilized shows in black for better combat tracker contrast
  - No more filter issues - CSS ensures intended colors display correctly

### Bug Fixes

- Fixed permission errors preventing players from marking enemies as defeated
- Fixed NPC sheets becoming unresponsive during text field editing
- Fixed textarea fields cutting off last line of text in powers/actions
- Fixed form submission loop causing sheet freezes
- Fixed skill item effect description auto-resize issues
- Fixed 404 console errors from missing background images

### Localization

- Added `activateOriginAbility` and `activateOriginAbilityDesc` keys in EN/PL/FR
- Stamina spend dialog now includes origin ability option with proper translations

## Versions 0.0.36 - 0.0.40 Summary (2025-12-08 to 2025-12-10)

### Major Features Implemented

- **Stamina Tactical Options System**: Complete tactical spend dialog with 3 options (1 Stamina each):
  - Extra movement action for battlefield repositioning
  - Increase thrown weapon range by 1 level or 2 zones
  - Ignore encumbrance effect for 1 round
  - Icon-only button on character sheet with tooltip
  - Streamlined yellow-themed chat messages with character name highlight
  - ApplicationV2 dialog with radio button selection UI
- **CSS Organization & Localization**: Complete stylesheet reorganization and language-specific UI
  - Moved dialog styles to `styles/partials/` folder (attack-dialog, spellcasting-dialog, stamina-spend-dialog)
  - Conditional hiding of English subtitles when system language is English
  - `html[lang="en"]` selectors for language-specific CSS rules
  - Hidden bilingual labels in: Attack/Damage dialogs, Spellcasting, Character sheet sections, NPC sheets
- **NPC Sheet Performance Fixes**: Complete resolution of freezing and synchronization issues
  - Disabled ApplicationV2 auto-submit (`submitOnChange: false`) to prevent UI blocking
  - Wounded checkbox uses dedicated action handler with non-blocking async updates
  - Defense value synchronization: basePhysical properly updates on manual edits
  - Immediate CSS feedback, deferred Combat Tracker refresh
- **Release System Improvements**: Automatic version detection and deployment
  - Manifest URL changed to `releases/latest/download/system.json`
  - Download URL changed to `releases/latest/download/conan-the-hyborian-age.zip`
  - Release assets include both versioned and non-versioned ZIP files

### Technical Improvements

- **Handlebars Helper Compatibility**: Removed conflicting helpers overriding Foundry VTT v13 built-ins
  - Removed: `concat`, `eq`, `ne`, `gt`, `lt`, `select` (now using Foundry's built-in versions)
  - Kept only custom implementations: `times` and `includes`
  - Better compatibility with Foundry VTT v13+
- **NPC Defense Management**: Improved basePhysical synchronization logic
  - Defense.physical field listener syncs basePhysical when no effects active
  - Defence/Immobilized toggles only set basePhysical on first use (no overwrite)
  - Eliminated event listener multiplication in wounded checkbox
- **Stamina Dialog Architecture**: Modern ApplicationV2 implementation
  - HandlebarsApplicationMixin for template rendering
  - Chat messages with flags for tracking spent Stamina and selected option
  - Replaced deprecated `FormDataExtended` with `foundry.applications.ux.FormDataExtended`
  - Button integrated into `.stamina-controls` wrapper with flexbox layout
- **Code Cleanup**: Removed unused variables and optimized async operations
  - Removed unused `originalCombatRollInitiative` in combat override
  - Optimized wounded toggle: CSS immediate, actor update non-blocking, tracker deferred
  - Fixed radio button icon alignment (no overlap)
  - Fixed chat message cost display (hardcoded value instead of template variable)

### UI/UX Improvements

- NPC sheets now responsive without freezing during text field edits
- Modifier slider colors fixed in attack dialog (`!important` for gradient)
- Clean UI when using English language (no redundant subtitles)
- Improved CSS organization with partials folder for maintainability
- Smooth wounded checkbox toggling with visual feedback

### Documentation & Release

- Added Known Issues section documenting Poisoned status as UI-only
- Updated README.md file structure reflecting new CSS organization
- GitHub release workflow aligned with Foundry system best practices
- Added 14 new localization keys for Stamina tactical spend (PL/EN/FR)
- System versions bumped from 0.0.36 to 0.0.40

## [0.0.22-0.0.35] - 2025-11-21 / 2025-12-09

### Added

- **Modularized Sorcery Damage System**: Three independent options — Wits die, custom die, fixed value; roll logic moved to `roll-mechanics.mjs` and `roll-sorcery-damage.mjs`
- **"Deal Damage" Button**: Chat message integration for PC, NPC, and magic attacks; flag-based one-time use; armor reduction with minimum 1 damage
- **Complete NPC Damage System**: `NPCDamageDialog` for melee/ranged; color-coded chat messages (green for minions, red for antagonists); automatic "Roll Damage" prompt after successful hits
- **Visual HP Indicator**: Red `.life-injured` highlight on character sheet when `actual < max`
- **Automatic Token Configuration**: Characters get linked tokens, NPCs get unlinked by default via `_preCreate` hook
- **Unlinked Token Support**: Token-specific data, `tokenId`/`sceneId` flags, correct actor resolution for linked vs. unlinked
- **Stamina Spending System**: Context menu on chat messages to spend 1–2 Stamina for +1/+2 roll boosts or +1d4/+2d4 damage; "Massive Damage" option when exactly 1 Stamina remains; Stamina Massive Damage stacks with Flex Effect
- **Flex Effect Enhancements**: Sorcery option for spell cost recovery (LP and Stamina); Massive Damage option; color-coded buttons (blue/green/purple/red); gradient header with sword elements
- **Spell Cost Recovery**: Temporary cost storage in actor flags; purple-themed chat breakdown on recovery
- **XP Refund for Spells**: `initialCost` flag on spell items; automatic XP restore on deletion with localized notification
- **Minion Defeated Status**: `defeated` field in template; skull overlay on tokens; combat tracker sync by `tokenId`
- **French Translation (v0.0.35)**: Complete `lang/fr.json` (611 lines) — Force, Agilité, Résistance, Astuce; Endurance, Effet de Souplesse, Dégâts Massifs

### Changed

- Magic damage chat headers: distinct purple pulsating style; melee/ranged/thrown colors restored with higher CSS specificity
- Attribute display: `label` as main text, `abbr` as smaller caption below
- Radio button styling in damage dialog: consistent dark center, shadow, proper alignment
- Sheet synchronization: socket-based bidirectional sync between actor and token sheets using `baseActor` pattern
- Hook migration: `renderChatMessage` → `renderChatMessageHTML`; context menu via direct `ChatLog.prototype._getEntryContextOptions` override (v13 compatible)
- Die parsing: robust regex `/(\d*)d(\d+)/i` for formats `d6`, `1d6`, `2d8` with proper multi-die calculation

### Fixed

- Fixed-value magic damage always returning zero from chat
- Antagonist life points using wrong data structure (object → number)
- Character HP not updating after damage (`lifePoints.current` → `lifePoints.actual`)
- Unlinked token damage path (`actorData.system` → `delta.system`)
- Ranged damage returning `undefined` (`totalDamage` → `damageTotal`)
- Duplicate `applySorceryEffect` method blocking recovery
- Defeated banner appearing when minion only wounded
- Context menu not shown in Foundry v13 (deprecated hook)
- Double 3D dice animation on NPC rolls
- `targetToken.update is not a function` error
- Spell XP not refunding on deletion; missing Polish/English localization keys

## [0.0.1-0.0.21] - 2025-10-27 / 2025-11-18

### Core System Foundation (v0.0.1-0.0.4)

- **4-Attribute System**: Might, Edge, Grit, Wits with variable die types (d6/d8/d10)
- **Character Creation**: Interactive wizard with 10 origins, 16-point distribution, automatic derived values
- **Flex Die Mechanics**: d10 Flex Die with special effects and 3D dice integration
- **Difficulty System**: Attribute testing with modifiers (-3 to +3) and Winds of Fate (1 = auto-fail)
- **Starting Skills**: CRUD system with automatic XP tracking and origin skills
- **Bilingual Support**: Complete Polish/English localization throughout
- **ApplicationV2 Architecture**: Modern Foundry v13 implementation with auto-save

### Equipment & Combat (v0.0.5-0.0.10)

- **Armor & Weapons**: Complete management with drag & drop, equip/unequip, automatic calculations
- **Combat Rules**: Shield restrictions, weapon combination limits, validation systems
- **Initiative System**: Edge-based initiative with Combat Tracker integration
- **Skills & Spells as Items**: Item-based management with XP economy
- **Item Synchronization**: Bidirectional sync between world and embedded items

### NPC & Magic Systems (v0.0.11-0.0.15)

- **NPC Types**: Minion and Antagonist actors with separate sheets and attributes (d4-d12)
- **Sorcery System**: Origin-based magic restrictions with 5 disciplines
- **Spellcasting**: Complete dialog with LP/Stamina costs and magic attacks
- **Modern Chat**: Unified roll format with visual dice display and success/failure

### Advanced Features (v0.0.16-0.0.21)

- **Magic Damage**: Wits die, Custom die, and Fixed value damage options
- **Status Effects**: Defence (+2), Immobilized (Defense = 0), Poisoned toggles
- **Damage System**: Type selector (Melee/Thrown/Ranged/Sorcery) with chat integration
- **CSS Organization**: Modular structure with partials folder

### Technical Achievements

- ApplicationV2 and HandlebarsApplicationMixin throughout
- Combat Tracker integration with custom initiative
- Comprehensive validation systems
- Modern CSS with flexbox layouts
- Native DOM manipulation (no jQuery)
- Dice So Nice integration with custom bronze Flex die
