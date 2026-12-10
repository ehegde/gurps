import * as Settings from '../../lib/miscellaneous-settings.js'

/**
 * Settings dialog for features added by the Frostrix fork.
 * Opened from Game Settings > GURPS 4e Game Aid > "Frostrix Fork Settings".
 * Each toggle is stored as its own hidden world Boolean setting (config: false).
 */
// Built lazily: miscellaneous-settings.js imports this file, so its constants are not yet initialized when this
// module is first evaluated. Reading them inside a function defers access until the dialog is used.
const getFrostrixToggles = () => [
  {
    key: Settings.SETTING_AUTO_DEDUCT_SPELL_FP,
    label: 'GURPS.settingAutoDeductSpellFP',
    hint: 'GURPS.settingHintAutoDeductSpellFP',
  },
  {
    key: Settings.SETTING_IMPORT_POOL_TRACKERS,
    label: 'GURPS.settingImportPoolTrackers',
    hint: 'GURPS.settingHintImportPoolTrackers',
  },
  {
    key: Settings.SETTING_BARBRAWL_POOL_BARS,
    label: 'GURPS.settingBarBrawlPoolBars',
    hint: 'GURPS.settingHintBarBrawlPoolBars',
  },
  {
    key: Settings.SETTING_BARRIER_ABSORBS_DAMAGE,
    label: 'GURPS.settingBarrierAbsorbsDamage',
    hint: 'GURPS.settingHintBarrierAbsorbsDamage',
  },
]

export class FrostrixForkSettings extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.api.ApplicationV2
) {
  static DEFAULT_OPTIONS = {
    tag: 'form',
    id: 'frostrix-fork-settings',
    window: { title: 'GURPS.settingFrostrixForkSettings' },
    position: { width: 480 },
    form: {
      handler: FrostrixForkSettings.#onSubmit,
      closeOnSubmit: true,
    },
  }

  static PARTS = {
    main: { template: 'systems/gurps/templates/frostrix-fork-settings.hbs' },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options)
    return foundry.utils.mergeObject(context, {
      toggles: getFrostrixToggles().map(t => ({
        ...t,
        value: !!game.settings.get(Settings.SYSTEM_NAME, t.key),
      })),
    })
  }

  static async #onSubmit(_event, _form, formData) {
    const data = formData.object
    for (const t of getFrostrixToggles()) {
      await game.settings.set(Settings.SYSTEM_NAME, t.key, !!data[t.key])
    }
  }
}
