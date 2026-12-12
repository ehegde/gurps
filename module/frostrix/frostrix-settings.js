import * as Settings from '../../lib/miscellaneous-settings.js'
// Registers the Night Energy hooks. Loaded here because miscellaneous-settings.js already imports this file.
import './night-energy.js'

/**
 * Settings dialog for features added by the Frostrix fork.
 * Opened from Game Settings > GURPS 4e Game Aid > "Frostrix Fork Settings".
 * Each toggle is stored as its own hidden world Boolean setting (config: false).
 *
 * Uses the same layout as the system's Combat Settings dialog (templates/settings.hbs and
 * styles/_settings.scss): one row per setting with the checkbox on the right, the hint below and
 * alternating shading, grouped into fieldsets by feature area.
 */

// Built lazily: miscellaneous-settings.js imports this file, so its constants are not yet initialized when this
// module is first evaluated. Reading them inside a function defers access until the dialog is used.
const getFrostrixGroups = () => [
  {
    legend: 'GURPS.frostrixGroupSpells',
    settings: [
      Settings.SETTING_AUTO_DEDUCT_SPELL_FP,
      Settings.SETTING_SPELL_CHANNELING,
      Settings.SETTING_SPELL_MAINTENANCE,
    ],
  },
  {
    legend: 'GURPS.frostrixGroupGcsImport',
    settings: [
      Settings.SETTING_IMPORT_POOL_TRACKERS,
      Settings.SETTING_BARBRAWL_POOL_BARS,
      Settings.SETTING_SPELL_LEVEL_FROM_NOTES,
    ],
  },
  {
    legend: 'GURPS.frostrixGroupDamage',
    settings: [
      Settings.SETTING_BARRIER_ABSORBS_DAMAGE,
      Settings.SETTING_FROSTRIX_BLUNT_TRAUMA,
      Settings.SETTING_CRIT_DOUBLE_DAMAGE,
    ],
  },
  {
    legend: 'GURPS.frostrixGroupCombat',
    settings: [
      Settings.SETTING_MANEUVER_WINDOW,
      Settings.SETTING_MANEUVER_WINDOW_AUTO_OPEN,
      Settings.SETTING_MANEUVER_RULE_FIXES,
      Settings.SETTING_AIM_INTERRUPT,
    ],
  },
  {
    legend: 'GURPS.frostrixGroupStatus',
    settings: [
      Settings.SETTING_STATUS_MOVE_DODGE_FIX,
      Settings.SETTING_STATUS_DODGE_HALVED_NOTE,
      Settings.SETTING_STATUS_MODIFIER_FIXES,
      Settings.SETTING_STATUS_BAD_MODIFIERS,
      Settings.SETTING_STATUS_INCAPACITATED,
      Settings.SETTING_STATUS_ONETHIRD_ALL_UPDATES,
    ],
  },
  {
    legend: 'GURPS.frostrixGroupNight',
    settings: [Settings.SETTING_NIGHT_ENERGY, Settings.SETTING_NIGHT_ENERGY_THRESHOLD],
  },
]

/**
 * One-time step per world: turn off the built-in "Damage: Blunt Trauma" setting, which the fork replaces with
 * FROSTRIX Blunt Trauma. Changing that setting's default only helps worlds that never saved it, so a world that
 * already has it stored as on is switched off once here. After that the GM's choice is left alone, so it can be
 * turned back on in the main GURPS settings. Only a GM can write world settings.
 */
Hooks.once('ready', async () => {
  if (!game.user?.isGM) return
  if (game.settings.get(Settings.SYSTEM_NAME, Settings.SETTING_FROSTRIX_BUILTIN_BT_OFF_DONE)) return

  if (game.settings.get(Settings.SYSTEM_NAME, Settings.SETTING_BLUNT_TRAUMA)) {
    await game.settings.set(Settings.SYSTEM_NAME, Settings.SETTING_BLUNT_TRAUMA, false)
    console.log('GURPS | Frostrix fork: turned off the built-in Blunt Trauma setting (one-time)')
  }
  await game.settings.set(Settings.SYSTEM_NAME, Settings.SETTING_FROSTRIX_BUILTIN_BT_OFF_DONE, true)
})

export class FrostrixForkSettings extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.api.ApplicationV2
) {
  static DEFAULT_OPTIONS = {
    tag: 'form',
    id: 'frostrix-fork-settings',
    classes: ['gga', 'standard-form'],
    window: { title: 'GURPS.settingFrostrixForkSettings', icon: 'fa-solid fa-snowflake', resizable: true },
    // A fixed height (like Combat Settings) keeps the window on screen, so the settings list scrolls inside it.
    // With 'auto' the window grew past the bottom of the screen and had nothing to scroll.
    position: { width: 600, height: 640 },
    form: {
      handler: FrostrixForkSettings.#onSubmit,
      closeOnSubmit: true,
    },
  }

  static PARTS = {
    main: {
      scrollable: ['settings-list'],
      template: 'systems/gurps/templates/frostrix-fork-settings.hbs',
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options)

    const groups = getFrostrixGroups().map(group => ({
      legend: game.i18n.localize(group.legend),
      entries: group.settings.map(key => {
        const config = game.settings.settings.get(`${Settings.SYSTEM_NAME}.${key}`)
        const value = game.settings.get(Settings.SYSTEM_NAME, key)
        let field
        if (config?.type === Number) {
          const { min, max, step } = config.range ?? {}
          field = new foundry.data.fields.NumberField({ required: true, initial: config.default, min, max, step })
        } else {
          field = new foundry.data.fields.BooleanField({ initial: config?.default ?? false })
        }
        field.name = key
        field.label = game.i18n.localize(config?.name ?? key)
        field.hint = game.i18n.localize(config?.hint ?? '')
        return { field, value: config?.type === Number ? value : !!value }
      }),
    }))

    return foundry.utils.mergeObject(context, {
      intro: game.i18n.localize('GURPS.settingHintFrostrixForkSettings'),
      groups,
    })
  }

  static async #onSubmit(_event, _form, formData) {
    const data = formData.object
    let needsReload = false
    for (const group of getFrostrixGroups()) {
      for (const key of group.settings) {
        const config = game.settings.settings.get(`${Settings.SYSTEM_NAME}.${key}`)
        const oldValue = game.settings.get(Settings.SYSTEM_NAME, key)
        let newValue
        if (config?.type === Number) {
          const number = Number(data[key])
          newValue = Number.isFinite(number) ? number : config.default
        } else {
          newValue = !!data[key]
        }
        if (newValue === oldValue) continue
        await game.settings.set(Settings.SYSTEM_NAME, key, newValue)
        if (config?.requiresReload) needsReload = true
      }
    }
    // Settings saved through game.settings.set don't trigger Foundry's reload prompt, so ask here.
    if (needsReload) {
      const reloadConfirm = foundry.applications.settings?.SettingsConfig?.reloadConfirm
      if (reloadConfirm) await reloadConfirm({ world: true })
      else ui.notifications.warn(game.i18n.localize('GURPS.frostrixReloadNeeded'))
    }
  }
}
