import { GurpsActorModernSheet, countItems } from './sheet.ts'
import * as Settings from '../../../lib/miscellaneous-settings.js'
import { isPostureOrManeuver } from './utils/effect.ts'
import { ResourceTrackerManager } from '../../resource-tracker/resource-tracker-manager.js'

interface NpcSheetData {
  system?: GurpsActorSystem
  effects?: ActiveEffect[]
  skillCount?: number
  traitCount?: number
  meleeCount?: number
  rangedCount?: number
  showHPTinting?: boolean
  moveMode?: GurpsMoveMode
  parryblock?: string | number
  defense?: { dr: string; split?: Record<string, number> }
  useCI?: boolean
  poolBars?: PoolBar[]
}

interface PoolBar {
  name: string
  value: number
  max: number
  color: string
  path: string
}

// Frostrix fork: Resource Trackers shown as header bars on the NPC/mini sheet, with their default colors.
const POOL_BARS = [
  { alias: 'energy', color: '#f1c40f' },
  { alias: 'barrier', color: '#ff69b4' },
]

export class GurpsActorNpcModernSheet extends GurpsActorModernSheet {
  static override get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      classes: ['gurps', 'sheet', 'actor', 'modern-sheet', 'ms-compact', 'ms-npc-modern-sheet'],
      width: 650,
      height: 550,
      tabs: [],
      scrollY: ['.ms-npc-body'],
    })
  }

  // @ts-expect-error - Template returns NPC sheet path which differs from parent
  override get template() {
    if (!game.user!.isGM && this.actor.limited) return 'systems/gurps/templates/actor/actor-sheet-gcs-limited.hbs'
    return 'systems/gurps/templates/actor/actor-npc-modern-sheet.hbs'
  }

  override getData(): NpcSheetData {
    const sheetData = super.getData() as NpcSheetData

    sheetData.effects = sheetData.effects?.filter(effect => !isPostureOrManeuver(effect))

    sheetData.skillCount = countItems(sheetData.system?.skills)
    sheetData.traitCount = countItems(sheetData.system?.ads)
    sheetData.meleeCount = countItems(sheetData.system?.melee)
    sheetData.rangedCount = countItems(sheetData.system?.ranged)
    sheetData.showHPTinting = game.settings!.get(Settings.SYSTEM_NAME, Settings.SETTING_PORTRAIT_HP_TINTING)
    sheetData.moveMode = this.actor.getCurrentMoveMode()

    sheetData.defense = this.actor.getTorsoDr()
    sheetData.parryblock = this.actor.getEquippedParry()
    sheetData.useCI = game.settings!.get(Settings.SYSTEM_NAME, Settings.SETTING_USE_CONDITIONAL_INJURY as never)
    sheetData.poolBars = this.#poolBars()

    return sheetData
  }

  /**
   * Frostrix fork: header bars for the Energy and Barrier Resource Trackers, if the actor has them. The bar color is
   * the matching Resource Tracker template's Bar Max color, or yellow (Energy) / pink (Barrier) without one.
   */
  #poolBars(): PoolBar[] {
    const trackers = (this.actor.system as any).additionalresources?.tracker ?? {}
    const templates: any[] = ResourceTrackerManager.getAllTemplates() ?? []
    const norm = (s: unknown) =>
      String(s ?? '')
        .trim()
        .toLowerCase()

    return POOL_BARS.flatMap(({ alias, color }) => {
      const found = Object.entries(trackers).find(([, t]: [string, any]) => norm(t?.alias) === alias)
      if (!found) return []
      const [key, tracker] = found as [string, any]
      const template = templates.find(t => norm(t?.tracker?.alias) === alias)
      return [
        {
          name: tracker.name || template?.tracker?.name || alias,
          value: Number(tracker.value) || 0,
          max: Number(tracker.max) || 0,
          color: template?.barMaxColor || color,
          path: `system.additionalresources.tracker.${key}`,
        },
      ]
    })
  }

  override activateListeners(html: JQuery): void {
    super.activateListeners(html)

    // Frostrix fork: reset an Energy or Barrier bar to its max.
    html.find('.ms-resource-reset[data-action="reset-pool"]').on('click', (event: JQuery.ClickEvent) => {
      event.preventDefault()
      const path = (event.currentTarget as HTMLElement).dataset.path
      if (!path) return
      this.actor.update({ [`${path}.value`]: foundry.utils.getProperty(this.actor, `${path}.max`) })
    })
  }

  override async _render(force?: boolean, options?: Application.RenderOptions): Promise<void> {
    const scrollContainer = this.element?.find('.ms-npc-body')[0]
    const scrollTop = scrollContainer?.scrollTop ?? 0
    await super._render(force, options)
    if (scrollTop > 0) {
      const newContainer = this.element?.find('.ms-npc-body')[0]
      if (newContainer) newContainer.scrollTop = scrollTop
    }
  }
}
