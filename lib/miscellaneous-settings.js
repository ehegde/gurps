'use strict'

import { ItemImageSettings } from '../module/actor/actor-sheet.js'
import { TaggedModifierSettings } from '../module/actor/effect-modifier-popout.js'
import ModifierBucketJournals from '../module/modifier-bucket/select-journals.js'
import { QuickRollSettings } from '../module/token/quick-roll-settings.js'
import { FrostrixForkSettings } from '../module/frostrix/frostrix-settings.js'
import { SemanticVersion } from './semver.js'

export const SYSTEM_NAME = 'gurps'
export const SETTING_MIGRATION_VERSION = 'migration-version'
export const SETTING_DEFAULT_LOCATION = 'default-hitlocation'
export const SETTING_SIMPLE_DAMAGE = 'combat-simple-damage'
export const SETTING_APPLY_DIVISOR = 'combat-apply-divisor'
export const SETTING_BLUNT_TRAUMA = 'combat-blunt-trauma'
export const SETTING_BODY_HITS = 'combat-body-hits'
export const SETTING_LOCATION_MODIFIERS = 'combat-location-modifiers'
export const SETTING_WHISPER_STATUS_EFFECTS = 'whisper-status-effects'
export const SETTING_CHANGELOG_VERSION = 'changelogVersion'
export const SETTING_SHOW_CHANGELOG = 'showChangelogv2' //change setting to 'reset' for everyone... now that change log only displays changes since last start
export const SETTING_RANGE_TO_BUCKET = 'range-to-bucket'
export const SETTING_MODIFIER_TOOLTIP = 'modifier_tooltip'
export const SETTING_IGNORE_IMPORT_NAME = 'ignore_import_name'
export const SETTING_IMPORT_HP_FP = 'import_hp_fp'
export const SETTING_IMPORT_BODYPLAN = 'import_bodyplan'
export const SETTING_IMPORT_EXTENDED_VALUES_GCS = 'import_extended_values_gcs'
export const SETTING_ENHANCED_INPUT = 'enhanced-numeric-input'
export const SETTING_SHOW_THE_MATH = 'show-the-math'
export const SETTING_AUTOMATIC_ENCUMBRANCE = 'automatic-encumbrance'
export const SETTING_MOOK_DEFAULT_EDITOR = 'mook-default-editor'
export const SETTING_MOOK_DEFAULT = 'mook-default'
export const SETTING_SHOW_SHEET_NAVIGATION = 'sheet-navigation'
export const SETTING_ONLY_GMS_OPEN_ADD = 'only-gms-open-add'
export const SETTING_AUTOMATIC_ONETHIRD = 'automatic-onethird'
export const SETTING_PLAYER_CHAT_PRIVATE = 'player-chat-private'
export const SETTING_BUCKET_SELECT_JOURNALS = 'bucket-select-journals'
export const SETTING_BUCKET_POSITION = 'bucket-position'
export const SETTING_BUCKET_3D6_IMAGE = 'bucket-3d6-image'
export const SETTING_BUCKET_D6_IMAGE = 'bucket-d6-image'
export const SETTING_BUCKET_JOURNALS = 'bucket-journals'
export const SETTING_BUCKET_SCALE = 'bucket-scale-factor'
export const SETTING_FRIGHT_CHECK_TABLE = 'frightcheck-table'
export const SETTING_USE_CONDITIONAL_INJURY = 'useConditionalInjury'
export const SETTING_CHECK_EQUIPPED = 'check-equipped'
export const SETTING_SHIFT_CLICK_BLIND = 'shift-click-blind'
export const SETTING_SHOW_USER_CREATED = 'show-user-created'
export const SETTING_SHOW_FOUNDRY_CREATED = 'show-foundry-created'
export const SETTING_ignoreImportQty = 'ignoreImportQty'
export const SETTING_BLOCK_IMPORT = 'block-import'
export const SETTING_SHOW_3D6 = 'show-3d6'
export const SETTING_CONVERT_RANGED = 'convert-ranged'
export const SETTING_AUTOMATICALLY_SET_IGNOREQTY = 'auto-ignore-qty'
export const SETTING_ALT_SHEET = 'alt-sheet'
export const SETTING_PHYSICAL_DICE = 'physical-dice'
export const SETTING_IMPORT_FILE_ENCODING = 'import-file-encoding'
export const SETTING_REMOVE_UNEQUIPPED = 'remove-unequipped-weapons'
export const SETTING_USE_BROWSER_IMPORTER = 'use-browser-importer'
export const SETTING_SHOW_CHAT_FOR_REELING_TIRED = 'show-chat-reeling-tired'
export const SETTING_USE_QUINTESSENCE = 'use-quintessence'
export const SETTING_DEFAULT_ADD_ACTION = 'default-add-action'
export const SETTING_PORTRAIT_PATH = 'portrait-path'
export const SETTING_OVERWRITE_PORTRAITS = 'overwrite-portraitsk'
export const SETTING_CTRL_KEY = 'ctrl-key'
export const SETTING_USE_FOUNDRY_ITEMS = 'use-foundry-items'
export const SETTING_SHOW_DEBUG_INFO = 'show-debug-info'
export const SETTING_SHOW_FOUNDRY_GLOBAL_ITEMS = 'show-foundry-global-items'
export const SETTING_SHOW_ITEM_IMAGE = 'show-item-image'

export const SETTING_USE_QUICK_ROLLS = 'use-quick-rolls'
export const SETTING_SHOW_CONFIRMATION_ROLL_DIALOG = 'show-confirmation-roll-dialog'
export const SETTING_ALLOW_TARGETED_ROLLS = 'allow-targeted-rolls'
export const SETTING_USE_TAGGED_MODIFIERS = 'use-tagged-modifiers'
export const SETTING_MODIFY_DICE_PLUS_ADDS = 'modify-dice-plus-adds'
export const SETTING_USE_MAX_ACTIONS = 'use-max-actions'
export const SETTING_ALLOW_AFTER_MAX_ACTIONS = 'allow-after-max-actions'
export const SETTING_ADD_SHOCK_AT_TURN = 'add-shock-at-turn'
export const SETTING_ALLOW_ROLLS_BEFORE_COMBAT_START = 'allow-rolls-before-combat-start'
export const SETTING_ADD_CUMULATIVE_PARRY_PENALTIES = 'add-cumulative-parry-penalties'
export const SETTING_PORTRAIT_HP_TINTING = 'portrait-hp-tinting'
export const SETTING_AUTO_DEDUCT_SPELL_FP = 'auto-deduct-spell-fp'
// Frostrix fork settings (shown in the "Frostrix Fork Settings" dialog, not the main list)
export const SETTING_FROSTRIX_MENU = 'frostrix-fork-settings'
export const SETTING_IMPORT_POOL_TRACKERS = 'frostrix-import-pool-trackers'
export const SETTING_BARBRAWL_POOL_BARS = 'frostrix-barbrawl-pool-bars'
export const SETTING_BARRIER_ABSORBS_DAMAGE = 'frostrix-barrier-absorbs-damage'
export const SETTING_FROSTRIX_BLUNT_TRAUMA = 'frostrix-blunt-trauma'
export const SETTING_CRIT_DOUBLE_DAMAGE = 'frostrix-crit-double-damage'
export const SETTING_NIGHT_ENERGY = 'frostrix-night-energy'
export const SETTING_SPELL_LEVEL_FROM_NOTES = 'frostrix-spell-level-from-notes'
export const SETTING_SPELL_CHANNELING = 'frostrix-spell-channeling'
export const SETTING_SPELL_MAINTENANCE = 'frostrix-spell-maintenance'
export const SETTING_NIGHT_ENERGY_THRESHOLD = 'frostrix-night-energy-threshold'
export const SETTING_MANEUVER_WINDOW = 'frostrix-maneuver-window'
export const SETTING_MANEUVER_WINDOW_AUTO_OPEN = 'frostrix-maneuver-window-auto-open'
export const SETTING_MANEUVER_RULE_FIXES = 'frostrix-maneuver-rule-fixes'
export const SETTING_AIM_INTERRUPT = 'frostrix-aim-interrupt'
export const SETTING_STATUS_MOVE_DODGE_FIX = 'frostrix-status-move-dodge-fix'
export const SETTING_STATUS_MODIFIER_FIXES = 'frostrix-status-modifier-fixes'
export const SETTING_STATUS_ONETHIRD_ALL_UPDATES = 'frostrix-status-onethird-all-updates'
export const SETTING_STATUS_BAD_MODIFIERS = 'frostrix-status-bad-modifiers'
export const SETTING_STATUS_INCAPACITATED = 'frostrix-status-incapacitated'
export const SETTING_STATUS_DODGE_HALVED_NOTE = 'frostrix-status-dodge-halved-note'
// Records that the one-time "turn off built-in Blunt Trauma" step has run in this world.
export const SETTING_FROSTRIX_BUILTIN_BT_OFF_DONE = 'frostrix-builtin-blunt-trauma-off-done'

export const VERSION_096 = SemanticVersion.fromString('0.9.6')
export const VERSION_097 = SemanticVersion.fromString('0.9.7')
export const VERSION_0104 = SemanticVersion.fromString('0.10.4')

// TODO encapsulate in an object and provide typed getters and setters
export function initializeSettings() {
  Hooks.once('init', async function () {
    // Game Aid Information Settings ----

    // Show Debug Information for Documents
    game.settings.register(SYSTEM_NAME, SETTING_SHOW_DEBUG_INFO, {
      name: game.i18n.localize('GURPS.settingShowDebugInfo'),
      hint: game.i18n.localize('GURPS.settingHintShowDebugInfo'),
      scope: 'client',
      config: true,
      type: Boolean,
      default: true,
      requiresReload: true,
      onChange: value => console.log(`Show Debug Info for Documents: ${value}`),
    })

    // Keep track of the last version number
    game.settings.register(SYSTEM_NAME, SETTING_CHANGELOG_VERSION, {
      name: 'Changelog Version',
      scope: 'client',
      config: false,
      type: String,
      default: '0.0.0',
      onChange: value => console.log(`Change Log version : ${value}`),
    })

    // Keep track of the last version number
    game.settings.register(SYSTEM_NAME, SETTING_MIGRATION_VERSION, {
      name: 'Migration Version',
      scope: 'world',
      config: false,
      type: String,
      default: '0.0.0',
      onChange: value => console.log(`Migration Log version : ${value}`),
    })

    // In case the user wants to see what changed between versions
    game.settings.register(SYSTEM_NAME, SETTING_SHOW_CHANGELOG, {
      name: game.i18n.localize('GURPS.settingShowReadMe'),
      hint: game.i18n.localize('GURPS.settingHintShowReadMe'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Show Change Log : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_SHOW_3D6, {
      name: game.i18n.localize('GURPS.settingShowDiceRoller'),
      hint: game.i18n.localize('GURPS.settingHintShowDiceRoller'),
      scope: 'client',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Show Dice Roller : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_PHYSICAL_DICE, {
      name: game.i18n.localize('GURPS.settingUsePhysicalDice'),
      hint: game.i18n.localize('GURPS.settingHintUsePhysicalDice'),
      scope: 'client',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Use Physical Dice : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_USE_QUINTESSENCE, {
      name: game.i18n.localize('GURPS.settingUseQuintessence'),
      hint: game.i18n.localize('GURPS.settingHintUseQuintessence'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Use Quintessence : ${value}`),
    })

    // GCS/GCA Import Configuration ----

    game.settings.register(SYSTEM_NAME, SETTING_USE_FOUNDRY_ITEMS, {
      name: game.i18n.localize('GURPS.settingUseFoundryItems'),
      hint: game.i18n.localize('GURPS.settingHintUseFoundryItems'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Using Foundry Items for Equipment : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_IGNORE_IMPORT_NAME, {
      name: game.i18n.localize('GURPS.settingImportIgnoreName'),
      hint: game.i18n.localize('GURPS.settingHintImportIgnoreName'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Ignore import name : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_BLOCK_IMPORT, {
      name: game.i18n.localize('GURPS.settingBlockImport'),
      hint: game.i18n.localize('GURPS.settingHintBlockImport'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Block import : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_AUTOMATICALLY_SET_IGNOREQTY, {
      name: game.i18n.localize('GURPS.settingAutoIgnoreQty'),
      hint: game.i18n.localize('GURPS.settingHintAutoIgnoreQty'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Automatically set ignore QTY : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_IMPORT_HP_FP, {
      name: game.i18n.localize('GURPS.settingImportHPAndFP'),
      hint: game.i18n.localize('GURPS.settingHintImportHPAndFP'),
      scope: 'world',
      config: true,
      default: 2,
      type: Number,
      choices: {
        0: game.i18n.localize('GURPS.settingImportHPAndFPUseFile'),
        1: game.i18n.localize('GURPS.settingImportHPAndFPIgnore'),
        2: game.i18n.localize('GURPS.settingImportHPAndFPAsk'),
      },
      onChange: value => console.log(`Import of Current HP and FP : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_IMPORT_BODYPLAN, {
      name: game.i18n.localize('GURPS.settingImportBodyPlan'),
      hint: game.i18n.localize('GURPS.settingImportHintBodyPlan'),
      scope: 'world',
      config: true,
      default: 2,
      type: Number,
      choices: {
        0: game.i18n.localize('GURPS.settingImportBodyPlanUseFile'),
        1: game.i18n.localize('GURPS.settingImportBodyPlanIgnore'),
        2: game.i18n.localize('GURPS.settingImportBodyPlanAsk'),
      },
      onChange: value => console.log(`Import of Body Plan : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_IMPORT_EXTENDED_VALUES_GCS, {
      name: game.i18n.localize('GURPS.settingImportExtendedValuesGCS'),
      hint: game.i18n.localize('GURPS.settingImportHintExtendedValuesGCS'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Import Extended Cost/Weight from GCS : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_IMPORT_FILE_ENCODING, {
      name: game.i18n.localize('GURPS.settingImportEncoding'),
      hint: game.i18n.localize('GURPS.settingImportHintEncoding'),
      scope: 'world',
      config: true,
      default: 1,
      type: Number,
      choices: {
        0: game.i18n.localize('GURPS.settingImportEncodingISO8859'),
        1: game.i18n.localize('GURPS.settingImportEncodingUTF8'),
      },
      onChange: value => console.log(`Import encoding : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_USE_BROWSER_IMPORTER, {
      name: game.i18n.localize('GURPS.settingImportBrowserImporter'),
      hint: game.i18n.localize('GURPS.settingImportHintBrowserImporter'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Using non-locally hosted import dialog : ${value}`),
    })

    // Actor Sheet Configuration ----

    game.settings.register(SYSTEM_NAME, SETTING_SHOW_SHEET_NAVIGATION, {
      name: game.i18n.localize('GURPS.settingShowNavigation'),
      hint: game.i18n.localize('GURPS.settingHintShowNavigation'),
      scope: 'client',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Show navigation footer : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_PORTRAIT_HP_TINTING, {
      name: game.i18n.localize('GURPS.settingPortraitHPTinting'),
      hint: game.i18n.localize('GURPS.settingHintPortraitHPTinting'),
      scope: 'client',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Portrait HP Tinting: ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_ENHANCED_INPUT, {
      name: game.i18n.localize('GURPS.settingEnhancedInput'),
      hint: game.i18n.localize('GURPS.settingHintEnhancedInput'),
      scope: 'client',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Use enhanced numeric input : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_AUTOMATIC_ENCUMBRANCE, {
      name: game.i18n.localize('GURPS.settingCalculateEnc'),
      hint: game.i18n.localize('GURPS.settingHintCalculateEnc'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Use automatic encumbrance : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_CHECK_EQUIPPED, {
      name: game.i18n.localize('GURPS.settingUseEquipped'),
      hint: game.i18n.localize('GURPS.settingHintUseEquipped'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Check 'Equipped' items in weight calculation : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_REMOVE_UNEQUIPPED, {
      name: game.i18n.localize('GURPS.settingRemoveUnequipped'),
      hint: game.i18n.localize('GURPS.settingHintRemoveUnequipped'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => {
        for (const actor of game.actors.contents) {
          if (actor.permission >= CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER)
            if (actor.sheet)
              // Return true if the current game user has observer or owner rights to an actor
              actor.sheet.render()
        }
      },
    })

    game.settings.register(SYSTEM_NAME, SETTING_SHOW_USER_CREATED, {
      name: game.i18n.localize('GURPS.settingFlagUserCreated'),
      hint: game.i18n.localize('GURPS.settingHintFlagUserCreated'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Show a 'saved' icon for user created items : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_SHOW_FOUNDRY_CREATED, {
      name: game.i18n.localize('GURPS.settingFlagItems'),
      hint: game.i18n.localize('GURPS.settingHintFlagItems'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Show a 'star' icon for Foundry items : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_SHOW_FOUNDRY_GLOBAL_ITEMS, {
      name: game.i18n.localize('GURPS.settingGlobalItems'),
      hint: game.i18n.localize('GURPS.settingHintGlobalItems'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Show a 'globe' icon for Foundry items : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_ignoreImportQty, {
      name: game.i18n.localize('GURPS.settingQtyItems'),
      hint: game.i18n.localize('GURPS.settingHintQtyItems'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Show a 'star' icon for QTY/Count saved items : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_CONVERT_RANGED, {
      name: game.i18n.localize('GURPS.settingConvertRanged'),
      hint: game.i18n.localize('GURPS.settingHintConvertRanged'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Mulitple ranged columns during import : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_SHOW_ITEM_IMAGE, {
      name: game.i18n.localize('GURPS.settingShowItemImage'),
      hint: game.i18n.localize('GURPS.settingHintShowItemImage'),
      scope: 'client',
      config: false,
      type: Object,
      default: {
        feature: true,
        skill: true,
        spell: true,
        equipment: true,
      },
      onChange: value => console.log(`Show item image in inventory : ${JSON.stringify(value)}`),
    })

    game.settings.registerMenu(SYSTEM_NAME, SETTING_SHOW_ITEM_IMAGE, {
      name: game.i18n.localize('GURPS.settingShowItemImage'),
      label: game.i18n.localize('GURPS.settingLabelShowItemImage'),
      hint: game.i18n.localize('GURPS.settingHintShowItemImage'),
      type: ItemImageSettings,
      restricted: true,
    })

    // Modifier Bucket Configuration ----

    game.settings.register(SYSTEM_NAME, SETTING_MODIFIER_TOOLTIP, {
      name: game.i18n.localize('GURPS.modifierShowOnMouseOver'),
      hint: game.i18n.localize('GURPS.modifierShowOnMouseOverHint'),
      scope: 'client',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Modifier Tooltip on hover : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_RANGE_TO_BUCKET, {
      name: game.i18n.localize('GURPS.modifierAddRangeRuler'),
      hint: game.i18n.localize('GURPS.modifierAddRangeRulerHint'),
      scope: 'client',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Automatically add range ruler mod to bucket : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_BUCKET_SCALE, {
      name: game.i18n.localize('GURPS.modifierViewScale'),
      hint: game.i18n.localize('GURPS.modifierViewScaleHint'),
      scope: 'client',
      config: true,
      default: 1.0,
      type: Number,
      choices: {
        0.8: game.i18n.localize('GURPS.modifierScaleVerySmall'),
        0.9: game.i18n.localize('GURPS.modifierScaleSmall'),
        1.0: game.i18n.localize('GURPS.modifierScaleNormal'),
        1.1: game.i18n.localize('GURPS.modifierScaleLarge'),
        1.2: game.i18n.localize('GURPS.modifierScaleVeryLarge'),
      },
      onChange: value => console.log(`Modifier Bucket Scale: ${value}`),
    })

    game.settings.registerMenu(SYSTEM_NAME, SETTING_BUCKET_SELECT_JOURNALS, {
      name: game.i18n.localize('GURPS.modifierSelectJournals'),
      hint: game.i18n.localize('GURPS.modifierSelectJournalsHint'),
      label: game.i18n.localize('GURPS.modifierSelectJournalButton'),
      type: ModifierBucketJournals,
      restricted: false,
    })

    game.settings.register(SYSTEM_NAME, SETTING_BUCKET_JOURNALS, {
      name: game.i18n.localize('GURPS.modifierJournals'),
      scope: 'client',
      config: false,
      type: Object,
      default: {},
      onChange: value => console.log(`Updated Modifier Bucket Journals: ${JSON.stringify(value)}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_BUCKET_POSITION, {
      name: game.i18n.localize('GURPS.modifierPosition'),
      hint: game.i18n.localize('GURPS.modifierPositionHint'),
      scope: 'client',
      config: true,
      default: 'left',
      choices: {
        left: game.i18n.localize('GURPS.modifierPositionLeft'),
        right: game.i18n.localize('GURPS.modifierPositionRight'),
      },
      requiresReload: true,
      onChange: value => console.log(`Updated Modifier Bucket Position: ${JSON.stringify(value)}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_BUCKET_3D6_IMAGE, {
      name: game.i18n.localize('GURPS.modifier3d6Image'),
      hint: game.i18n.localize('GURPS.modifier3d6ImageHint'),
      scope: 'client',
      config: true,
      default: 'systems/gurps/icons/threed6new.png',
      filePicker: true,
      requiresReload: true,
      onChange: value => console.log(`Updated Modifier 3d6 Bucket Image: ${JSON.stringify(value)}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_BUCKET_D6_IMAGE, {
      name: game.i18n.localize('GURPS.modifierD6Image'),
      hint: game.i18n.localize('GURPS.modifierD6ImageHint'),
      scope: 'client',
      config: true,
      default: 'systems/gurps/icons/die-new.png',
      filePicker: true,
      requiresReload: true,
      onChange: value => console.log(`Updated Modifier d6 Bucket Image: ${JSON.stringify(value)}`),
    })

    // Combat options ----

    // Damage calculation options ----

    game.settings.register(SYSTEM_NAME, SETTING_ONLY_GMS_OPEN_ADD, {
      name: game.i18n.localize('GURPS.settingDamageRestrictADD'),
      hint: game.i18n.localize('GURPS.settingHintDamageRestrictADD'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Only GMs can open ADD : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_SIMPLE_DAMAGE, {
      name: game.i18n.localize('GURPS.settingDamageSimpleADD'),
      hint: game.i18n.localize('GURPS.settingHintDamageSimpleADD'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Use simple Apply Damage Dialog : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_DEFAULT_LOCATION, {
      name: game.i18n.localize('GURPS.settingDamageLocation'),
      hint: game.i18n.localize('GURPS.settingHintDamageLocation'),
      scope: 'world',
      config: true,
      type: String,
      choices: {
        Torso: game.i18n.localize('GURPS.settingDamageLocationTorso'),
        Random: game.i18n.localize('GURPS.settingDamageLocationRandom'),
      },
      default: 'Torso',
      onChange: value => console.log(`Default hit location: ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_APPLY_DIVISOR, {
      name: game.i18n.localize('GURPS.settingDamageAD'),
      hint: game.i18n.localize('GURPS.settingHintDamageAD'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Apply Armor Divisor : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_BLUNT_TRAUMA, {
      name: game.i18n.localize('GURPS.settingDamageBluntTrauma'),
      hint: game.i18n.localize('GURPS.settingHintDamageBluntTrauma'),
      scope: 'world',
      config: true,
      type: Boolean,
      // Frostrix fork: off by default; the fork's own "FROSTRIX Blunt Trauma" rule is used instead.
      default: false,
      onChange: value => console.log(`Apply Blunt Trauma : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_LOCATION_MODIFIERS, {
      name: game.i18n.localize('GURPS.settingDamageLocationMods'),
      hint: game.i18n.localize('GURPS.settingHintDamageLocationMods'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Apply Location Modifiers : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_SHOW_THE_MATH, {
      name: game.i18n.localize('GURPS.settingDamageMath'),
      hint: game.i18n.localize('GURPS.settingHintDamageMath'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Always expand SHOW THE MATH : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_USE_CONDITIONAL_INJURY, {
      name: game.i18n.localize('GURPS.settingDamageCondInjury'),
      hint: game.i18n.localize('GURPS.settingHintDamagCondInjury'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => GURPS.ConditionalInjury.update(),
    })

    game.settings.register(SYSTEM_NAME, SETTING_BODY_HITS, {
      name: game.i18n.localize('Damage: Body Hits'),
      hint: game.i18n.localize(
        'From High Tech 162: Body Hits caps piercing, impaling, and tight-beam burning damage dealt to the torso at 2x max hp, and also adds a 1/6 chance of hitting vitals when targeting the torso.'
      ),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Damage: Body Hits : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_DEFAULT_ADD_ACTION, {
      name: game.i18n.localize('GURPS.settingDefaultADDAction'),
      hint: game.i18n.localize('GURPS.settingHintefaultADDAction'),
      scope: 'world',
      config: true,
      type: String,
      choices: {
        apply: game.i18n.localize('GURPS.addApplyInjury'),
        quiet: game.i18n.localize('GURPS.addApplyInjuryQuietly'),
        target: game.i18n.localize('GURPS.settingApplyBasedOnTarget'),
      },
      default: 'target',
      onChange: value => console.log(`ADD apply option: ${value}`),
    })

    // Status Effects Configuration ----

    game.settings.register(SYSTEM_NAME, SETTING_WHISPER_STATUS_EFFECTS, {
      name: game.i18n.localize('GURPS.settingStatusWhisper'),
      hint: game.i18n.localize('GURPS.settingHintStatusWhisper'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Whisper Status Effects : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_AUTOMATIC_ONETHIRD, {
      name: game.i18n.localize('GURPS.settingStatusReeling'),
      hint: game.i18n.localize('GURPS.settingHintStatusReeling'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Use automatic reeling/tired : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_SHOW_CHAT_FOR_REELING_TIRED, {
      name: game.i18n.localize('GURPS.settingShowChatReeling'),
      hint: game.i18n.localize('GURPS.settingHintShowChatReeling'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Display Reeling/Tired Status in Chat : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_SHIFT_CLICK_BLIND, {
      name: game.i18n.localize('GURPS.settingPlayerBlindRoll'),
      hint: game.i18n.localize('GURPS.settingHintPlayerBlindRoll'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`SHIFT Click does a Blind roll for players : ${value}`),
    })

    // Frostrix Fork Settings ----
    // These toggles are hidden from the main list (config: false) and edited through the dialog below.

    game.settings.registerMenu(SYSTEM_NAME, SETTING_FROSTRIX_MENU, {
      name: game.i18n.localize('GURPS.settingFrostrixForkSettings'),
      label: game.i18n.localize('GURPS.settingLabelFrostrixForkSettings'),
      hint: game.i18n.localize('GURPS.settingHintFrostrixForkSettings'),
      icon: 'fa-solid fa-snowflake',
      type: FrostrixForkSettings,
      restricted: true,
    })

    game.settings.register(SYSTEM_NAME, SETTING_AUTO_DEDUCT_SPELL_FP, {
      name: game.i18n.localize('GURPS.settingAutoDeductSpellFP'),
      hint: game.i18n.localize('GURPS.settingHintAutoDeductSpellFP'),
      scope: 'world',
      config: false,
      type: Boolean,
      default: true,
    })

    game.settings.register(SYSTEM_NAME, SETTING_IMPORT_POOL_TRACKERS, {
      name: game.i18n.localize('GURPS.settingImportPoolTrackers'),
      hint: game.i18n.localize('GURPS.settingHintImportPoolTrackers'),
      scope: 'world',
      config: false,
      type: Boolean,
      default: true,
    })

    game.settings.register(SYSTEM_NAME, SETTING_BARRIER_ABSORBS_DAMAGE, {
      name: game.i18n.localize('GURPS.settingBarrierAbsorbsDamage'),
      hint: game.i18n.localize('GURPS.settingHintBarrierAbsorbsDamage'),
      scope: 'world',
      config: false,
      type: Boolean,
      default: true,
    })

    // Frostrix fork: the Maneuvers & Status window opened from the combat tracker.
    for (const [key, label] of [
      [SETTING_MANEUVER_WINDOW, 'ManeuverWindow'],
      [SETTING_MANEUVER_WINDOW_AUTO_OPEN, 'ManeuverWindowAutoOpen'],
      [SETTING_MANEUVER_RULE_FIXES, 'ManeuverRuleFixes'],
      [SETTING_AIM_INTERRUPT, 'AimInterrupt'],
    ]) {
      game.settings.register(SYSTEM_NAME, key, {
        name: game.i18n.localize(`GURPS.setting${label}`),
        hint: game.i18n.localize(`GURPS.settingHint${label}`),
        scope: 'world',
        config: false,
        type: Boolean,
        default: true,
        onChange: () => ui.combat?.render(),
      })
    }

    // Frostrix fork: status effect rules. Status definitions are built at startup, so these need a reload.
    for (const [key, label] of [
      [SETTING_STATUS_MOVE_DODGE_FIX, 'StatusMoveDodgeFix'],
      [SETTING_STATUS_MODIFIER_FIXES, 'StatusModifierFixes'],
      [SETTING_STATUS_ONETHIRD_ALL_UPDATES, 'StatusOneThirdAllUpdates'],
      [SETTING_STATUS_BAD_MODIFIERS, 'StatusBadModifiers'],
      [SETTING_STATUS_INCAPACITATED, 'StatusIncapacitated'],
      [SETTING_STATUS_DODGE_HALVED_NOTE, 'StatusDodgeHalvedNote'],
    ]) {
      game.settings.register(SYSTEM_NAME, key, {
        name: game.i18n.localize(`GURPS.setting${label}`),
        hint: game.i18n.localize(`GURPS.settingHint${label}`),
        scope: 'world',
        config: false,
        type: Boolean,
        default: true,
        requiresReload: true,
      })
    }

    game.settings.register(SYSTEM_NAME, SETTING_CRIT_DOUBLE_DAMAGE, {
      name: game.i18n.localize('GURPS.settingCritDoubleDamage'),
      hint: game.i18n.localize('GURPS.settingHintCritDoubleDamage'),
      scope: 'world',
      config: false,
      type: Boolean,
      default: true,
    })

    game.settings.register(SYSTEM_NAME, SETTING_FROSTRIX_BLUNT_TRAUMA, {
      name: game.i18n.localize('GURPS.settingFrostrixBluntTrauma'),
      hint: game.i18n.localize('GURPS.settingHintFrostrixBluntTrauma'),
      scope: 'world',
      config: false,
      type: Boolean,
      default: true,
    })

    game.settings.register(SYSTEM_NAME, SETTING_SPELL_CHANNELING, {
      name: game.i18n.localize('GURPS.settingSpellChanneling'),
      hint: game.i18n.localize('GURPS.settingHintSpellChanneling'),
      scope: 'world',
      config: false,
      type: Boolean,
      default: true,
    })

    game.settings.register(SYSTEM_NAME, SETTING_SPELL_MAINTENANCE, {
      name: game.i18n.localize('GURPS.settingSpellMaintenance'),
      hint: game.i18n.localize('GURPS.settingHintSpellMaintenance'),
      scope: 'world',
      config: false,
      type: Boolean,
      default: true,
    })

    game.settings.register(SYSTEM_NAME, SETTING_SPELL_LEVEL_FROM_NOTES, {
      name: game.i18n.localize('GURPS.settingSpellLevelFromNotes'),
      hint: game.i18n.localize('GURPS.settingHintSpellLevelFromNotes'),
      scope: 'world',
      config: false,
      type: Boolean,
      default: true,
    })

    game.settings.register(SYSTEM_NAME, SETTING_NIGHT_ENERGY, {
      name: game.i18n.localize('GURPS.settingNightEnergy'),
      hint: game.i18n.localize('GURPS.settingHintNightEnergy'),
      scope: 'world',
      config: false,
      type: Boolean,
      default: true,
    })

    game.settings.register(SYSTEM_NAME, SETTING_NIGHT_ENERGY_THRESHOLD, {
      name: game.i18n.localize('GURPS.settingNightEnergyThreshold'),
      hint: game.i18n.localize('GURPS.settingHintNightEnergyThreshold'),
      scope: 'world',
      config: false,
      type: Number,
      range: { min: 0, max: 1, step: 0.05 },
      default: 1,
    })

    game.settings.register(SYSTEM_NAME, SETTING_FROSTRIX_BUILTIN_BT_OFF_DONE, {
      scope: 'world',
      config: false,
      type: Boolean,
      default: false,
    })

    game.settings.register(SYSTEM_NAME, SETTING_BARBRAWL_POOL_BARS, {
      name: game.i18n.localize('GURPS.settingBarBrawlPoolBars'),
      hint: game.i18n.localize('GURPS.settingHintBarBrawlPoolBars'),
      scope: 'world',
      config: false,
      type: Boolean,
      default: true,
    })

    game.settings.register(SYSTEM_NAME, SETTING_PLAYER_CHAT_PRIVATE, {
      name: game.i18n.localize('GURPS.settingPlayerChatPrivate'),
      hint: game.i18n.localize('GURPS.settingHintPlayerChatPrivate'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Player chat private : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_FRIGHT_CHECK_TABLE, {
      name: 'Fright Check table name',
      scope: 'world',
      config: false,
      type: String,
      default: 'Fright Check',
      onChange: value => console.log(`Fright Check table name : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_PORTRAIT_PATH, {
      name: 'Portrait Path',
      hint: 'Choose where character portraits are stored (in the global Foundry User Data directory, or the local world directory).',
      scope: 'world',
      config: true,
      type: String,
      default: 'global',
      choices: {
        global: 'Global ([Foundry User Data]/Data/images/portaits/',
        local: 'Local ([Foundry User Data]/Data/worlds/[World]/images/portaits/)',
      },
      onChange: value => console.log(`Portrait Path : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_OVERWRITE_PORTRAITS, {
      name: 'Overwrite Portraits',
      hint: 'Choose whether character portraits are overwritten on import',
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Overwrite Portraits : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_CTRL_KEY, {
      name: 'Set ROLL MODE based on CTRL Key',
      hint: 'Automatically change the ROLL MODE for chat based on whether the CTRL/CMD key is down.',
      scope: 'client',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`ROLL MODE on CTRL KEY : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_USE_QUICK_ROLLS, {
      name: game.i18n.localize('GURPS.settingUseQuickRolls'),
      hint: game.i18n.localize('GURPS.settingHintUseQuickRolls'),
      scope: 'world',
      config: false,
      type: Object,
      default: {
        enabled: true,
        attributeChecks: true,
        otherChecks: true,
        attackChecks: true,
        defenseChecks: true,
        markedChecks: true,
      },
      onChange: async value => {
        console.log(`Use Quick Roll configuration : ${JSON.stringify(value)}`)
      },
    })

    game.settings.registerMenu(SYSTEM_NAME, SETTING_USE_QUICK_ROLLS, {
      name: game.i18n.localize('GURPS.settingUseQuickRolls'),
      label: game.i18n.localize('GURPS.settingLabelUseQuickRolls'),
      hint: game.i18n.localize('GURPS.settingHintUseQuickRolls'),
      type: QuickRollSettings,
      restricted: true,
    })

    /**
     * TODO: Automatically set to true if useTaggedModifiers:autoAdd is true.
     */
    game.settings.register(SYSTEM_NAME, SETTING_SHOW_CONFIRMATION_ROLL_DIALOG, {
      name: game.i18n.localize('GURPS.settingShowConfirmationRollDialog'),
      hint: game.i18n.localize('GURPS.settingHintShowConfirmationRoll'),
      scope: 'client',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => {
        if (value === false) {
          const taggedModifiers = game.settings.get(SYSTEM_NAME, SETTING_USE_TAGGED_MODIFIERS)
          if (taggedModifiers && taggedModifiers.autoAdd) {
            game.settings.set(SYSTEM_NAME, SETTING_SHOW_CONFIRMATION_ROLL_DIALOG, true) // revert to true
            const message = `Show Confirmation Roll Dialog cannot be disabled when "Use Tagged Modifiers" is set to autoAdd.`
            ui.notifications.error(message)
          }
        }
        console.log(`Show Confirmation Roll Dialog : ${value}`)
      },
    })

    game.settings.register(SYSTEM_NAME, SETTING_ALLOW_TARGETED_ROLLS, {
      name: game.i18n.localize('GURPS.settingAllowTargetedRolls'),
      hint: game.i18n.localize('GURPS.settingHintAllowTargetedRolls'),
      scope: 'world',
      config: true,
      type: String,
      choices: {
        Allow: game.i18n.localize('GURPS.allow'),
        Warn: game.i18n.localize('GURPS.warn'),
        Forbid: game.i18n.localize('GURPS.forbid'),
      },
      default: 'Warn',
      onChange: value => console.log(`Allow Rolls without Target : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_ALLOW_ROLLS_BEFORE_COMBAT_START, {
      name: game.i18n.localize('GURPS.settingAllowRollsBeforeCombatStart'),
      hint: game.i18n.localize('GURPS.settingHintAllowRollsBeforeCombatStart'),
      scope: 'world',
      config: true,
      type: String,
      choices: {
        Allow: game.i18n.localize('GURPS.allow'),
        Warn: game.i18n.localize('GURPS.warn'),
        Forbid: game.i18n.localize('GURPS.forbid'),
      },
      default: 'Warn',
      onChange: value => console.log(`Allow Rolls before Combat is initiated : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_USE_MAX_ACTIONS, {
      name: game.i18n.localize('GURPS.settingUseMaxActions'),
      hint: game.i18n.localize('GURPS.settingHintUseMaxActions'),
      scope: 'world',
      config: true,
      type: String,
      choices: {
        Disable: game.i18n.localize('GURPS.disable'),
        AllCombatant: game.i18n.localize('GURPS.allCombatants'),
        AllTokens: game.i18n.localize('GURPS.allTokensInScene'),
      },
      default: 'allCombatant',
      onChange: value => console.log(`Use Max Actions per Token : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_ALLOW_AFTER_MAX_ACTIONS, {
      name: game.i18n.localize('GURPS.settingAllowAfterMaxActions'),
      hint: game.i18n.localize('GURPS.settingHintAllowAfterMaxActions'),
      scope: 'world',
      config: true,
      type: String,
      choices: {
        Allow: game.i18n.localize('GURPS.allow'),
        Warn: game.i18n.localize('GURPS.warn'),
        Forbid: game.i18n.localize('GURPS.forbid'),
      },
      default: 'Warn',
      onChange: value => console.log(`Allow Action after Max Actions : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_ADD_CUMULATIVE_PARRY_PENALTIES, {
      name: game.i18n.localize('GURPS.settingAddCumulativeParryPenalties'),
      hint: game.i18n.localize('GURPS.settingHintAddCumulativeParryPenalties'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: true,
      onChange: value => console.log(`Automatically add cumulative parry penalties : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_USE_TAGGED_MODIFIERS, {
      name: game.i18n.localize('GURPS.settingUseTaggedModifiers'),
      hint: game.i18n.localize('GURPS.settingHintUseTaggedModifiers'),
      scope: 'world',
      config: false,
      type: Object,
      default: {
        autoAdd: true,
        checkConditionals: true,
        checkReactions: true,
        useSpellCollegeAsTag: false,
        allRolls: 'all',
        allAttributesRolls: 'attribute',
        allSkillRolls: 'skill',
        allSpellRolls: 'spell',
        allDamageRolls: 'damage',
        allAttackRolls: 'hit',
        allRangedRolls: 'ranged',
        allMeleeRolls: 'melee',
        allDefenseRolls: 'defense',
        allDODGERolls: 'dodge',
        allParryRolls: 'parry',
        allBlockRolls: 'block',
        allPERRolls: 'per',
        allWILLRolls: 'will',
        allSTRolls: 'st',
        allDXRolls: 'dx',
        allIQRolls: 'iq',
        allHTRolls: 'ht',
        allFRIGHTCHECKRolls: 'fright',
        allVISIONRolls: 'vision',
        allTASTESMELLRolls: 'taste, smell',
        allHEARINGRolls: 'hearing',
        allTOUCHRolls: 'touch',
        allCRRolls: 'control',
        combatOnlyTag: 'combat',
        nonCombatOnlyTag: 'no_combat',
        combatTempTag: 'temp',
      },
      onChange: async value => {
        console.log(`Tagged Modifiers configuration : ${JSON.stringify(value)}`)
        if (value.autoAdd) {
          // Automatically set the "show-confirmation-roll-dialog" to true if autoAdd is enabled.
          game.settings.set(SYSTEM_NAME, SETTING_SHOW_CONFIRMATION_ROLL_DIALOG, true)
        }
      },
    })

    game.settings.registerMenu(SYSTEM_NAME, SETTING_USE_TAGGED_MODIFIERS, {
      name: game.i18n.localize('GURPS.settingUseTaggedModifiers'),
      label: game.i18n.localize('GURPS.settingLabelUseTaggedModifiers'),
      hint: game.i18n.localize('GURPS.settingHintUseTaggedModifiers'),
      type: TaggedModifierSettings,
      restricted: true,
    })

    game.settings.register(SYSTEM_NAME, SETTING_MODIFY_DICE_PLUS_ADDS, {
      name: game.i18n.localize('GURPS.settingModifyDicePlusAdds'),
      hint: game.i18n.localize('GURPS.settingHintModifyDicePlusAdds'),
      scope: 'world',
      config: true,
      type: Boolean,
      default: false,
      onChange: value => console.log(`Use Modifying Dice + Adds rule : ${value}`),
    })

    game.settings.register(SYSTEM_NAME, SETTING_ADD_SHOCK_AT_TURN, {
      name: game.i18n.localize('GURPS.settingAddShockAtTurn'),
      hint: game.i18n.localize('GURPS.settingHintAddShockAtTurn'),
      scope: 'world',
      config: true,
      type: String,
      choices: {
        Immediately: game.i18n.localize('GURPS.immediately'),
        AtNextTurn: game.i18n.localize('GURPS.atNextTurn'),
      },
      default: 'AtNextTurn',
      onChange: value => console.log(`Adding Shock at Target : ${value}`),
    })
  })
}
