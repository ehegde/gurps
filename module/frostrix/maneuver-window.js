import * as Settings from '../../lib/miscellaneous-settings.js'
import Maneuvers from '../combat/maneuver.js'

/**
 * Frostrix fork: the Maneuvers & Status window.
 *
 * One shared window, opened from a button on each combatant in the combat tracker (GM and owners only), and
 * optionally on its own when an owned token's turn starts. The Maneuvers tab picks the token's maneuver with large,
 * labeled buttons; it can be changed freely during the turn and keeps what was already used this turn. The Status
 * tab toggles status effects, postures included. The token HUD and combat tracker maneuver menus are unchanged.
 */

const TEMPLATE = 'systems/gurps/templates/frostrix-maneuver-window.hbs'

const isEnabled = () => game.settings.get(Settings.SYSTEM_NAME, Settings.SETTING_MANEUVER_WINDOW)
const isAutoOpenEnabled = () =>
  isEnabled() && game.settings.get(Settings.SYSTEM_NAME, Settings.SETTING_MANEUVER_WINDOW_AUTO_OPEN)

// Maneuvers not listed here (e.g. from a module) go to "Other".
const MANEUVER_GROUPS = [
  {
    legend: 'GURPS.frostrixManeuverGroupBasic',
    ids: [
      'do_nothing',
      'move',
      'attack',
      'move_and_attack',
      'feint',
      'aim',
      'evaluate',
      'ready',
      'concentrate',
      'change_posture',
      'wait',
    ],
  },
  {
    legend: 'GURPS.frostrixManeuverGroupAllOutAttack',
    ids: ['allout_attack', 'aoa_determined', 'aoa_double', 'aoa_feint', 'aoa_strong', 'aoa_ranged', 'aoa_suppress'],
  },
  {
    legend: 'GURPS.frostrixManeuverGroupAllOutDefense',
    // Plain All-Out Defense is left out: the Increased Dodge/Parry/Block versions cover it, each with its own +2.
    ids: ['aod_dodge', 'aod_parry', 'aod_block', 'aod_double'],
  },
  { legend: 'GURPS.frostrixManeuverGroupOther', ids: null },
]

// Not offered in this window (still in the token HUD and combat tracker menus).
const HIDDEN_MANEUVERS = ['allout_defense']

// Status effects grouped by their "order" in module/effects/effects.js. Postures are found by type instead.
const STATUS_GROUPS = [
  { legend: 'GURPS.frostrixStatusGroupWounds', test: s => s.order < 200 },
  { legend: 'GURPS.frostrixStatusGroupShock', test: s => s.order >= 600 && s.order < 700 },
  { legend: 'GURPS.frostrixStatusGroupConditions', test: s => s.order >= 700 && s.order < 740 },
  { legend: 'GURPS.frostrixStatusGroupAfflictions', test: s => s.order >= 740 && s.order < 800 },
  { legend: 'GURPS.frostrixStatusGroupPain', test: s => s.order >= 800 && s.order < 900 },
  { legend: 'GURPS.frostrixStatusGroupMovement', test: s => s.order >= 900 && s.order < 1000 },
  { legend: 'GURPS.frostrixStatusGroupBad', test: s => s.order >= 1000 && s.order < 2000 },
  { legend: 'GURPS.frostrixStatusGroupCounters', test: s => s.order >= 2000 },
  { legend: 'GURPS.frostrixStatusGroupOther', test: () => true },
]

const isPosture = status => foundry.utils.getProperty(status, 'flags.gurps.effect.type') === 'posture'

/** Localize `key`, or return `fallback` when there is no translation for it. */
const localizeOr = (key, fallback) => (game.i18n.has(key) ? game.i18n.localize(key) : fallback)

function maneuverSummary(id, data) {
  const move = data.flags?.gurps?.move ?? 'step'
  const defense = data.flags?.gurps?.defense ?? 'any'
  const parts = [
    localizeOr(`GURPS.frostrixMove.${move}`, move),
    localizeOr(`GURPS.frostrixDefense.${defense}`, defense),
  ]
  const note = localizeOr(`GURPS.frostrixManeuverNote.${id}`, '')
  if (note) parts.push(note)
  return parts.join(' \u00b7 ')
}

/**
 * Players change their maneuver here only on their own turn; the GM any time. (Off-turn changes still go through
 * the token HUD or the combat tracker maneuver menu.)
 */
function canChangeManeuverNow(token) {
  if (game.user.isGM) return true
  return game.combats?.active?.combatant?.token?.id === token.id
}

/** True if this user should get the window automatically on this combatant's turn. */
function shouldAutoOpenFor(actor) {
  if (!actor) return false
  if (!game.user.isGM) return actor.isOwner
  // The GM gets it for combatants no connected player owns (NPCs, or a player who is offline).
  return !game.users.some(
    user => user.active && !user.isGM && actor.testUserPermission(user, CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER)
  )
}

export class ManeuverWindow extends foundry.applications.api.HandlebarsApplicationMixin(
  foundry.applications.api.ApplicationV2
) {
  /** @type {ManeuverWindow|null} */
  static instance = null

  static DEFAULT_OPTIONS = {
    id: 'frostrix-maneuver-window',
    classes: ['gga', 'frostrix-maneuver-window'],
    window: { title: 'GURPS.frostrixManeuverWindowTitle', icon: 'fa-solid fa-chess-knight', resizable: true },
    // Top left of the screen, clear of the scene controls.
    position: { left: 110, top: 60, width: 440, height: 680 },
    actions: {
      // Not 'tab': ApplicationV2 already uses that action for its own tab groups.
      fmwTab: ManeuverWindow.#onTab,
      maneuver: ManeuverWindow.#onManeuver,
      status: ManeuverWindow.#onStatus,
      standing: ManeuverWindow.#onStanding,
    },
  }

  static PARTS = {
    main: { template: TEMPLATE, scrollable: ['.fmw-body'] },
  }

  tokenId = null
  tab = 'maneuvers'

  /** Open the shared window for a token, or switch it to that token if it's already open. */
  static async open(token) {
    if (!token?.actor) return
    ManeuverWindow.instance ??= new ManeuverWindow()
    const app = ManeuverWindow.instance
    app.tokenId = token.id
    await app.render({ force: true })
    app.bringToFront?.()
  }

  /** Re-render if open. Debounced: one change often fires several hooks. */
  static refresh = foundry.utils.debounce(() => {
    const app = ManeuverWindow.instance
    if (app?.rendered) app.render()
  }, 100)

  get token() {
    return this.tokenId ? (canvas.tokens?.get(this.tokenId) ?? null) : null
  }

  get title() {
    const base = game.i18n.localize(this.options.window.title)
    return this.token ? `${base}: ${this.token.name}` : base
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options)
    const token = this.token
    const actor = token?.actor
    if (!actor) return { ...context, missing: true }

    // Same test as GurpsToken.setManeuver, which ignores tokens outside the active combat.
    const combat = game.combats?.active
    const combatActive = !!combat?.combatants.some(c => c.token?.id === token.id)
    const canChangeManeuver = combatActive && canChangeManeuverNow(token)

    const currentId = foundry.utils.getProperty(actor, 'system.conditions.maneuver') || 'do_nothing'
    const currentData = Maneuvers.getManeuver(currentId)

    // Maneuvers the world has in play, grouped.
    const inPlay = Maneuvers.getAllInPlay()
    const listed = new Set([...MANEUVER_GROUPS.flatMap(g => g.ids ?? []), ...HIDDEN_MANEUVERS])
    const toEntry = id => {
      const data = inPlay[id].data
      return {
        id,
        label: game.i18n.localize(data.label),
        img: data.img,
        summary: maneuverSummary(id, data),
        active: id === currentId,
      }
    }
    const maneuverGroups = MANEUVER_GROUPS.map(group => {
      const ids = group.ids ? group.ids.filter(id => id in inPlay) : Object.keys(inPlay).filter(id => !listed.has(id))
      return { legend: game.i18n.localize(group.legend), entries: ids.map(toEntry) }
    }).filter(group => group.entries.length > 0)

    // Status effects, postures first.
    const statuses = CONFIG.statusEffects.filter(s => s.id && s.id !== 'maneuver' && !s.img?.includes('/maneuvers/'))
    const toStatus = s => ({
      id: s.id,
      label: game.i18n.localize(s.name ?? s.label ?? s.id),
      img: s.img ?? s.icon,
      active: actor.statuses?.has(s.id) ?? false,
    })
    const postures = statuses.filter(isPosture).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    const remaining = statuses.filter(s => !isPosture(s))
    const statusGroups = [
      {
        legend: game.i18n.localize('GURPS.frostrixStatusGroupPostures'),
        standing: {
          label: game.i18n.localize(GURPS.StatusEffectStandingLabel ?? 'GURPS.status.Standing'),
          active: !postures.some(s => actor.statuses?.has(s.id)),
        },
        entries: postures.map(toStatus),
      },
    ]
    const placed = new Set()
    for (const group of STATUS_GROUPS) {
      const entries = remaining.filter(s => !placed.has(s.id) && group.test({ ...s, order: s.order ?? NaN }))
      entries.forEach(s => placed.add(s.id))
      if (entries.length) statusGroups.push({ legend: game.i18n.localize(group.legend), entries: entries.map(toStatus) })
    }

    return {
      ...context,
      missing: false,
      tokenName: token.name,
      tokenImg: token.document.texture?.src || actor.img,
      current: { label: game.i18n.localize(currentData.label), img: currentData.img },
      move: actor.system?.currentmove ?? '\u2013',
      dodge: actor.system?.currentdodge ?? '\u2013',
      combatActive,
      canChangeManeuver,
      isManeuvers: this.tab === 'maneuvers',
      isStatus: this.tab === 'status',
      maneuverGroups,
      statusGroups,
    }
  }

  _onClose(options) {
    super._onClose(options)
    if (ManeuverWindow.instance === this) ManeuverWindow.instance = null
  }

  static async #onTab(_event, target) {
    this.tab = target.dataset.tab === 'status' ? 'status' : 'maneuvers'
    await this.render()
  }

  static async #onManeuver(_event, target) {
    const token = this.token
    const id = target.dataset.id
    if (!token?.actor || !id) return
    if (!canChangeManeuverNow(token)) return
    if (foundry.utils.getProperty(token.actor, 'system.conditions.maneuver') === id) return

    await token.setManeuver(id, { keepTurnUsage: true })
    await token.drawEffects?.()
    ui.combat?.render()
    // Change Posture: show the Status tab, where the postures are, instead of closing.
    if (id === 'change_posture') {
      this.tab = 'status'
      await this.render()
      return
    }
    // Picking a new maneuver closes the window, on this client only. Anyone else with it open (e.g. the GM) just
    // sees it update through the hooks below.
    await this.close()
  }

  static async #onStatus(_event, target) {
    const actor = this.token?.actor
    const id = target.dataset.id
    if (!actor || !id) return
    await actor.toggleStatusEffect(id)
    ManeuverWindow.refresh()
  }

  static async #onStanding() {
    const actor = this.token?.actor
    if (!actor) return
    // Standing is "no posture": turn off whichever posture is on.
    for (const status of CONFIG.statusEffects.filter(isPosture)) {
      if (actor.statuses?.has(status.id)) await actor.toggleStatusEffect(status.id, { active: false })
    }
    ManeuverWindow.refresh()
  }
}

/* ---------------------------------------- */
/* Combat tracker button                     */
/* ---------------------------------------- */

/**
 * Adds the Maneuvers & Status button to a combatant row. GM and owners only.
 * @param {HTMLElement} element the combatant <li>
 */
export function addManeuverWindowButton(element, combatant, token) {
  if (!isEnabled() || !token?.actor) return
  if (!(game.user.isGM || combatant.isOwner)) return

  const controls = element.querySelector('.combatant-controls')
  if (!controls || controls.querySelector('.frostrix-maneuver-window-button')) return

  const button = document.createElement('a')
  button.className = 'combatant-control frostrix-maneuver-window-button'
  button.setAttribute('role', 'button')
  button.setAttribute('aria-label', game.i18n.localize('GURPS.frostrixManeuverWindowButton'))
  button.dataset.tooltip = 'GURPS.frostrixManeuverWindowButton'
  button.innerHTML = '<i class="fa-solid fa-chess-knight"></i>'
  button.addEventListener('click', event => {
    // Keep the tracker from also selecting/panning to the combatant.
    event.preventDefault()
    event.stopPropagation()
    ManeuverWindow.open(token)
  })
  controls.prepend(button)
}

/* ---------------------------------------- */
/* Hooks                                     */
/* ---------------------------------------- */

const isShownActor = actor => {
  const shown = ManeuverWindow.instance?.token?.actor
  return !!shown && !!actor && (shown === actor || (shown.id === actor.id && shown.isToken === actor.isToken))
}

Hooks.on('updateActor', actor => {
  if (isShownActor(actor)) ManeuverWindow.refresh()
})
for (const hook of ['createActiveEffect', 'updateActiveEffect', 'deleteActiveEffect']) {
  Hooks.on(hook, effect => {
    if (isShownActor(effect.parent)) ManeuverWindow.refresh()
  })
}
Hooks.on('updateToken', tokenDocument => {
  if (tokenDocument.id === ManeuverWindow.instance?.tokenId) ManeuverWindow.refresh()
})
Hooks.on('deleteCombat', () => ManeuverWindow.refresh())
Hooks.on('canvasReady', () => {
  // A different scene: the token the window was showing is gone.
  if (ManeuverWindow.instance?.rendered && !ManeuverWindow.instance.token) ManeuverWindow.instance.close()
})

// Open (or switch to) the token whose turn just started, for the users who control it.
Hooks.on('updateCombat', (combat, changed) => {
  if (!('turn' in changed || 'round' in changed)) {
    ManeuverWindow.refresh()
    return
  }
  ManeuverWindow.refresh()
  if (!isEnabled() || !combat.started || (combat.scene && combat.scene.id !== canvas.scene?.id)) return

  const combatant = combat.combatant
  const token = combatant?.tokenId ? canvas.tokens?.get(combatant.tokenId) : null
  if (!token?.actor) return

  // A window that's already open follows the turn to any token this user may see in it (GM: all; player: own).
  // Only a closed window uses the auto-open rules.
  const isOpen = !!ManeuverWindow.instance?.rendered
  const follow = isOpen && (game.user.isGM || token.actor.isOwner)
  const autoOpen = !isOpen && isAutoOpenEnabled() && shouldAutoOpenFor(token.actor)
  if (!follow && !autoOpen) return

  // Let the new turn's maneuver bookkeeping settle first.
  setTimeout(() => ManeuverWindow.open(token), 250)
})
