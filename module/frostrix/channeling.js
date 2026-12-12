import * as Settings from '../../lib/miscellaneous-settings.js'
import { gurpslink } from '../utilities/gurpslink.js'
import { armCritNow } from './crit-damage.js'
import { startMaintaining } from './maintenance.js'
import { parseSpellCost } from './spell-cost.js'

/**
 * Frostrix fork: spell casting time (channeling).
 *
 * A spell rolled successfully in a started combat channels for (casting time - 1) of the caster's turns:
 * 1 second is ready the turn it's rolled, 2 seconds on the caster's next turn, and so on. Out of combat, spells are
 * ready at once and nothing is tracked.
 *
 * State lives in the caster actor's flags (flags.gurps.frostrixChannel), so each unlinked token has its own:
 *   { spell, turnsLeft, ready, readyStamp, crit, otfs, combatId }
 *
 * - Countdown and readiness run on the active GM's client, at each combat turn change.
 * - "Ready" lasts until the end of the caster's turn, then the state is cleared.
 * - While channeling (not yet ready), taking injury, rolling an attack or spell, or rolling a defense calls for a
 *   Will-3 roll; failing it (or cancelling it) breaks the channeling.
 * - The combat tracker shows a badge for channeling and ready spells, with a button to stop channeling.
 */

const FLAG = 'frostrixChannel'

export const isChannelingEnabled = () =>
  !!game.settings.get(Settings.SYSTEM_NAME, Settings.SETTING_SPELL_CHANNELING)

const escape = text => foundry.utils.escapeHTML(String(text ?? ''))

/** Leading whole number of a casting time like "3 second", "3 seconds" or "3". At least 1. */
export function parseCastTime(casttime) {
  const value = parseInt(String(casttime ?? '').trim())
  return Number.isFinite(value) && value > 1 ? value : 1
}

function isActiveGM() {
  if (!game.user?.isGM) return false
  const activeGM = game.users?.activeGM
  return activeGM ? activeGM.isSelf : true
}

/** The combatant for this actor (a token's own copy for unlinked tokens) in a started combat, if any. */
function combatantFor(actor, combat = game.combat) {
  if (!combat?.started || !actor) return null
  return combat.combatants.find(c => c.actor?.uuid === actor.uuid) ?? null
}

export const getChannel = actor => actor?.getFlag?.(Settings.SYSTEM_NAME, FLAG) ?? null

async function setChannel(actor, data) {
  if (data) await actor.setFlag(Settings.SYSTEM_NAME, FLAG, data)
  else if (getChannel(actor)) await actor.unsetFlag(Settings.SYSTEM_NAME, FLAG)
}

async function postMessage(actor, html, { whisperGM = false } = {}) {
  const messageData = {
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class='gga-chat-message frostrix-channel-message'>${html}</div>`,
    // Lets OtF buttons in this message (e.g. the spell's damage) use the caster's own copy, see resolveSourceActor.
    flags: { gurps: { rollActorUuid: actor.uuid } },
  }
  if (whisperGM) messageData.whisper = ChatMessage.getWhisperRecipients('GM').map(u => u.id)
  await ChatMessage.create(messageData)
}

/** The OtF buttons found in the spell's notes, e.g. its damage, set to roll for this caster. */
function spellButtons(actor, otfs) {
  if (!otfs?.length) return ''
  return `<div class='frostrix-channel-otfs'>${otfs.map(o => gurpslink(`[@${actor.id}@${o}]`)).join(' ')}</div>`
}

async function announceReady(actor, channel) {
  await postMessage(
    actor,
    `<p><i class='fa-solid fa-wand-sparkles'></i> <strong>${escape(
      game.i18n.format('GURPS.channelReady', { name: actor.name, spell: channel.spell })
    )}</strong></p>${spellButtons(actor, channel.otfs)}`
  )
}

/**
 * Called after a spell roll succeeds. Starts channeling (or marks the spell ready at once) when the caster is in a
 * started combat.
 * @param {Actor} actor
 * @param {object} spell the spell component (name, casttime, notes)
 * @param {boolean} isCritSuccess
 */
export async function startChanneling(actor, spell, isCritSuccess) {
  if (!isChannelingEnabled() || !actor?.isOwner) return
  const combat = game.combat
  if (!combatantFor(actor, combat)) return

  const castTime = parseCastTime(spell?.casttime)
  const otfs = [...String(spell?.notes ?? '').matchAll(/\[([^\[\]]+)\]/g)].map(m => m[1].trim()).filter(Boolean)
  const base = {
    spell: spell?.name ?? '',
    crit: !!isCritSuccess,
    otfs,
    combatId: combat.id,
    maintain: parseSpellCost(spell?.maintain),
  }

  if (castTime <= 1) {
    const channel = { ...base, turnsLeft: 0, ready: true, readyStamp: { round: combat.round, turn: combat.turn } }
    await setChannel(actor, channel)
    await announceReady(actor, channel)
    await startMaintaining(actor, channel)
    return
  }

  await setChannel(actor, { ...base, turnsLeft: castTime - 1, ready: false, readyStamp: null })
  await postMessage(
    actor,
    `<p><i class='fa-solid fa-hourglass-half'></i> ${escape(
      game.i18n.format('GURPS.channelStart', { name: actor.name, spell: base.spell, turns: castTime - 1 })
    )}</p>`
  )
}

/** Stop channeling, with a chat message saying why. */
export async function stopChanneling(actor, reasonKey = 'GURPS.channelStopped') {
  const channel = getChannel(actor)
  if (!channel) return
  await setChannel(actor, null)
  if (channel.ready) return
  await postMessage(
    actor,
    `<p><i class='fa-solid fa-ban'></i> ${escape(game.i18n.format(reasonKey, { name: actor.name, spell: channel.spell }))}</p>`
  )
}

/**
 * Something might break the caster's concentration: they were injured, rolled an attack or spell, or rolled a
 * defense. While channeling (not yet ready) this calls for a Will-3 roll; failing or cancelling it breaks channeling.
 * @param {Actor} actor
 * @param {'injured'|'attack'|'defense'} reason
 */
export async function checkChannelingInterrupt(actor, reason) {
  if (!isChannelingEnabled() || !actor) return
  const channel = getChannel(actor)
  if (!channel || channel.ready) return
  if (actor._frostrixChannelCheck) return // the Will roll itself must not trigger another check
  actor._frostrixChannelCheck = true
  try {
    await postMessage(
      actor,
      `<p><i class='fa-solid fa-triangle-exclamation'></i> ${escape(
        game.i18n.format(`GURPS.channelInterrupt_${reason}`, { name: actor.name, spell: channel.spell })
      )}</p>`
    )
    const kept = await GURPS.executeOTF('Will-3', false, null, actor)
    if (!getChannel(actor)) return
    if (kept) {
      await postMessage(
        actor,
        `<p><i class='fa-solid fa-check'></i> ${escape(
          game.i18n.format('GURPS.channelKept', { name: actor.name, spell: channel.spell })
        )}</p>`
      )
    } else {
      await stopChanneling(actor, 'GURPS.channelBroken')
    }
  } finally {
    delete actor._frostrixChannelCheck
  }
}

/** Kind of roll for the interrupt check, from the roll's chat text; null if it doesn't interrupt. */
export function interruptKindForRoll(chatthing, isAttackOrSpell) {
  if (isAttackOrSpell) return 'attack'
  const text = String(chatthing ?? '')
  if (/(^|[\[@\s])(p|b):/i.test(text) || /\b(dodge|parry|block)\b/i.test(text)) return 'defense'
  return null
}

/* ---------------------------------------- */
/*  Turn handling (active GM only)          */
/* ---------------------------------------- */

Hooks.on('combatTurnChange', async (combat, _previous, current) => {
  if (!isActiveGM()) return

  for (const combatant of combat.combatants) {
    const actor = combatant.actor
    const channel = getChannel(actor)
    if (!channel) continue

    try {
      if (channel.combatId !== combat.id) {
        await setChannel(actor, null)
        continue
      }

      // A ready spell lasts until the end of the turn it became ready on.
      if (channel.ready) {
        const stamp = channel.readyStamp
        if (!stamp || stamp.round !== current.round || stamp.turn !== current.turn) await setChannel(actor, null)
        continue
      }

      if (combatant.id !== current.combatantId) continue

      const turnsLeft = (Number(channel.turnsLeft) || 0) - 1
      if (turnsLeft > 0) {
        await setChannel(actor, { ...channel, turnsLeft })
        continue
      }

      const ready = { ...channel, turnsLeft: 0, ready: true, readyStamp: { round: current.round, turn: current.turn } }
      await setChannel(actor, ready)
      if (channel.crit) await armCritNow(actor)
      await announceReady(actor, ready)
      await startMaintaining(actor, ready)
    } catch (err) {
      console.error(`GURPS | Channeling: could not update ${actor?.name}`, err)
    }
  }
})

Hooks.on('deleteCombat', async combat => {
  if (!isActiveGM()) return
  for (const combatant of combat.combatants) {
    if (getChannel(combatant.actor)) await setChannel(combatant.actor, null)
  }
})

/* ---------------------------------------- */
/*  Combat tracker badge                    */
/* ---------------------------------------- */

Hooks.on('renderCombatTracker', (_app, element) => {
  const root = element instanceof HTMLElement ? element : element?.[0]
  if (!root || !game.combat) return

  for (const li of root.querySelectorAll('.combatant[data-combatant-id]')) {
    li.querySelector('.frostrix-channel')?.remove()
    const actor = game.combat.combatants.get(li.dataset.combatantId)?.actor
    const channel = getChannel(actor)
    if (!channel) continue

    const badge = document.createElement('div')
    badge.classList.add('frostrix-channel', channel.ready ? 'ready' : 'channeling')
    const text = channel.ready
      ? game.i18n.format('GURPS.channelBadgeReady', { spell: channel.spell })
      : game.i18n.format('GURPS.channelBadge', { spell: channel.spell, turns: channel.turnsLeft })
    badge.innerHTML = `<i class='fa-solid ${channel.ready ? 'fa-wand-sparkles' : 'fa-hourglass-half'}'></i> ${escape(text)}`

    if (!channel.ready && (game.user.isGM || actor.isOwner)) {
      const stop = document.createElement('a')
      stop.classList.add('frostrix-channel-stop')
      stop.dataset.tooltip = game.i18n.localize('GURPS.channelStopButton')
      stop.innerHTML = `<i class='fa-solid fa-xmark'></i>`
      stop.addEventListener('click', event => {
        event.preventDefault()
        event.stopPropagation()
        stopChanneling(actor)
      })
      badge.append(' ', stop)
    }

    ;(li.querySelector('.token-name') ?? li).append(badge)
  }
})

// Redraw the tracker when channeling state changes. Unlinked tokens store it in the token's delta.
const touchesChannel = changes => JSON.stringify(changes ?? {}).includes(FLAG)
Hooks.on('updateActor', (_actor, changes) => {
  if (touchesChannel(changes)) ui.combat?.render()
})
Hooks.on('updateToken', (_token, changes) => {
  if (touchesChannel(changes)) ui.combat?.render()
})
