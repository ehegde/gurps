import * as Settings from '../../lib/miscellaneous-settings.js'
import { applyPayment, askSpellPayment, describePayment } from './spell-cost.js'

/**
 * Frostrix fork: maintaining spells.
 *
 * A spell with a maintenance cost becomes "maintained" once it's ready (see channeling.js). At the start of each of
 * the caster's later turns, a chat message asks the caster's owner and the GM to Maintain or Stop it:
 * - Maintain opens the Energy/HP payment window, then pays the cost. Nothing is paid until then.
 * - Stop ends the spell.
 * - If nobody decides before the caster's turn ends, the spell drops.
 *
 * State lives in the caster actor's flags (flags.gurps.frostrixMaintained), so each unlinked token has its own:
 *   [{ id, spell, cost, combatId, since: {round, turn}, pending: {round, turn} | null }]
 * Prompts, expiry and the combat tracker run on the active GM's client; the payment runs for whoever clicks.
 */

const FLAG = 'frostrixMaintained'

export const isMaintenanceEnabled = () =>
  !!game.settings.get(Settings.SYSTEM_NAME, Settings.SETTING_SPELL_MAINTENANCE)

const escape = text => foundry.utils.escapeHTML(String(text ?? ''))
const sameStamp = (a, b) => !!a && !!b && a.round === b.round && a.turn === b.turn

function isActiveGM() {
  if (!game.user?.isGM) return false
  const activeGM = game.users?.activeGM
  return activeGM ? activeGM.isSelf : true
}

export const getMaintained = actor => actor?.getFlag?.(Settings.SYSTEM_NAME, FLAG) ?? []

async function setMaintained(actor, list) {
  if (list.length) await actor.setFlag(Settings.SYSTEM_NAME, FLAG, list)
  else if (getMaintained(actor).length) await actor.unsetFlag(Settings.SYSTEM_NAME, FLAG)
}

function recipients(actor) {
  const ids = new Set(ChatMessage.getWhisperRecipients('GM').map(u => u.id))
  for (const user of game.users ?? []) if (!user.isGM && actor.testUserPermission?.(user, 'OWNER')) ids.add(user.id)
  return [...ids]
}

async function postMessage(actor, html, { whisper = false, flags = {} } = {}) {
  const messageData = {
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class='gga-chat-message frostrix-maintain-message'>${html}</div>`,
    flags: { gurps: { ...flags } },
  }
  if (whisper) messageData.whisper = recipients(actor)
  await ChatMessage.create(messageData)
}

const line = (icon, key, data) =>
  `<p><i class='fa-solid ${icon}'></i> ${escape(game.i18n.format(key, data))}</p>`

/**
 * Called when a spell becomes ready. A spell with a maintenance cost starts being maintained; the first payment is
 * asked for on the caster's next turn. Recasting a spell that's already maintained replaces it.
 * @param {Actor} actor
 * @param {{spell: string, maintain: number, combatId: string, readyStamp: {round: number, turn: number}}} channel
 */
export async function startMaintaining(actor, channel) {
  if (!isMaintenanceEnabled() || !actor || !(channel?.maintain > 0)) return
  const list = getMaintained(actor).filter(m => m.spell !== channel.spell)
  list.push({
    id: foundry.utils.randomID(),
    spell: channel.spell,
    cost: channel.maintain,
    combatId: channel.combatId,
    since: channel.readyStamp,
    pending: null,
  })
  await setMaintained(actor, list)
}

/** End a maintained spell, with a chat message saying why. */
export async function stopMaintaining(actor, id, reasonKey = 'GURPS.maintainStopped') {
  const list = getMaintained(actor)
  const entry = list.find(m => m.id === id)
  if (!entry) return
  await setMaintained(
    actor,
    list.filter(m => m.id !== id)
  )
  await postMessage(actor, line('fa-ban', reasonKey, { name: actor.name, spell: entry.spell }))
}

/** Maintain a spell for this turn: ask how to pay, then pay. Returns true if it was paid. */
export async function maintainSpell(actor, id) {
  const entry = getMaintained(actor).find(m => m.id === id)
  if (!entry?.pending) {
    ui.notifications?.info(game.i18n.localize('GURPS.maintainAlreadyDecided'))
    return false
  }

  const plan = await askSpellPayment(actor, entry.spell, entry.cost, {
    title: game.i18n.format('GURPS.maintainTitle', { spell: entry.spell }),
    intro: game.i18n.format('GURPS.maintainIntro', { spell: entry.spell, cost: entry.cost }),
  })
  if (!plan) return false

  // Someone else may have decided while the payment window was open.
  const current = getMaintained(actor)
  const now = current.find(m => m.id === id)
  if (!now?.pending) {
    ui.notifications?.info(game.i18n.localize('GURPS.maintainAlreadyDecided'))
    return false
  }

  await applyPayment(actor, plan)
  await setMaintained(
    actor,
    current.map(m => (m.id === id ? { ...m, pending: null } : m))
  )
  await postMessage(
    actor,
    line('fa-rotate', 'GURPS.maintainPaid', { name: actor.name, spell: entry.spell, paid: describePayment(plan) })
  )
  return true
}

/* ---------------------------------------- */
/*  Turn handling (active GM only)          */
/* ---------------------------------------- */

Hooks.on('combatTurnChange', async (combat, _previous, current) => {
  if (!isActiveGM()) return
  const stamp = { round: current.round, turn: current.turn }

  for (const combatant of combat.combatants) {
    const actor = combatant.actor
    let list = getMaintained(actor)
    if (!list.length) continue

    try {
      // Spells from another combat, or ones nobody maintained before the caster's turn ended, drop.
      const dropped = list.filter(m => m.combatId !== combat.id || (m.pending && !sameStamp(m.pending, stamp)))
      const droppedIds = new Set(dropped.map(m => m.id))

      // At the start of the caster's turn, ask about every spell that wasn't just cast this turn.
      const isCasterTurn = combatant.id === current.combatantId
      const toAsk = isCasterTurn
        ? list.filter(m => !droppedIds.has(m.id) && !m.pending && !sameStamp(m.since, stamp))
        : []
      const askIds = new Set(toAsk.map(m => m.id))

      // Re-read just before writing: channeling may have added a spell during this same turn change.
      list = getMaintained(actor)
        .filter(m => !droppedIds.has(m.id))
        .map(m => (askIds.has(m.id) ? { ...m, pending: stamp } : m))
      await setMaintained(actor, list)

      for (const entry of dropped) {
        if (entry.combatId === combat.id)
          await postMessage(actor, line('fa-ban', 'GURPS.maintainDropped', { name: actor.name, spell: entry.spell }))
      }

      for (const entry of toAsk) {
        const buttons = ['maintain', 'stop']
          .map(
            choice =>
              `<button type='button' class='frostrix-maintain-button' data-frostrix-maintain='${choice}' data-actor-uuid='${escape(
                actor.uuid
              )}' data-entry-id='${entry.id}'>${escape(game.i18n.localize(`GURPS.maintainButton_${choice}`))}</button>`
          )
          .join('')
        await postMessage(
          actor,
          `${line('fa-rotate', 'GURPS.maintainPrompt', {
            name: actor.name,
            spell: entry.spell,
            cost: entry.cost,
          })}<div class='frostrix-maintain-buttons'>${buttons}</div>`,
          { whisper: true }
        )
      }
    } catch (err) {
      console.error(`GURPS | Maintenance: could not update ${actor?.name}`, err)
    }
  }
})

Hooks.on('deleteCombat', async combat => {
  if (!isActiveGM()) return
  for (const combatant of combat.combatants) {
    if (getMaintained(combatant.actor).length) await setMaintained(combatant.actor, [])
  }
})

/* ---------------------------------------- */
/*  Chat buttons                            */
/* ---------------------------------------- */

Hooks.on('renderChatMessageHTML', (_message, html) => {
  for (const button of html.querySelectorAll?.('[data-frostrix-maintain]') ?? []) {
    button.addEventListener('click', async event => {
      event.preventDefault()
      const { frostrixMaintain: choice, actorUuid, entryId } = button.dataset
      const actor = foundry.utils.fromUuidSync(actorUuid)
      if (!actor) return
      if (!game.user.isGM && !actor.isOwner) {
        ui.notifications?.warn(game.i18n.localize('GURPS.maintainNotOwner'))
        return
      }
      if (!getMaintained(actor).find(m => m.id === entryId)?.pending) {
        ui.notifications?.info(game.i18n.localize('GURPS.maintainAlreadyDecided'))
        return
      }
      if (choice === 'maintain') await maintainSpell(actor, entryId)
      else await stopMaintaining(actor, entryId)
    })
  }
})

/* ---------------------------------------- */
/*  Combat tracker badge                    */
/* ---------------------------------------- */

Hooks.on('renderCombatTracker', (_app, element) => {
  const root = element instanceof HTMLElement ? element : element?.[0]
  if (!root || !game.combat) return

  for (const li of root.querySelectorAll('.combatant[data-combatant-id]')) {
    li.querySelectorAll('.frostrix-maintain').forEach(el => el.remove())
    const actor = game.combat.combatants.get(li.dataset.combatantId)?.actor
    for (const entry of getMaintained(actor)) {
      const badge = document.createElement('div')
      badge.classList.add('frostrix-maintain')
      if (entry.pending) badge.classList.add('pending')
      const key = entry.pending ? 'GURPS.maintainBadgePending' : 'GURPS.maintainBadge'
      badge.innerHTML = `<i class='fa-solid fa-rotate'></i> ${escape(
        game.i18n.format(key, { spell: entry.spell, cost: entry.cost })
      )}`

      if (game.user.isGM || actor.isOwner) {
        const stop = document.createElement('a')
        stop.classList.add('frostrix-maintain-stop')
        stop.dataset.tooltip = game.i18n.localize('GURPS.maintainButton_stop')
        stop.innerHTML = `<i class='fa-solid fa-xmark'></i>`
        stop.addEventListener('click', event => {
          event.preventDefault()
          event.stopPropagation()
          stopMaintaining(actor, entry.id)
        })
        badge.append(' ', stop)
      }

      ;(li.querySelector('.token-name') ?? li).append(badge)
    }
  }
})

const touchesMaintained = changes => JSON.stringify(changes ?? {}).includes(FLAG)
Hooks.on('updateActor', (_actor, changes) => {
  if (touchesMaintained(changes)) ui.combat?.render()
})
Hooks.on('updateToken', (_token, changes) => {
  if (touchesMaintained(changes)) ui.combat?.render()
})
