import * as Settings from '../../lib/miscellaneous-settings.js'

/**
 * Frostrix fork: paying for spells with Energy or HP.
 *
 * Before a spell roll, the caster picks Energy or HP in a small window that shows exactly what will be deducted.
 * Energy pays as much as it can and the rest comes from HP (e.g. cost 3 with 1 Energy left: Energy 1 -> 0, HP -2).
 * Without an Energy tracker, or with Energy at 0, only the HP choice is offered.
 *
 * The same functions are meant for maintenance payments, which are only charged once the player chooses to maintain.
 */

export const isSpellCostEnabled = () =>
  !!game.settings.get(Settings.SYSTEM_NAME, Settings.SETTING_AUTO_DEDUCT_SPELL_FP)

/** The spell cost as a whole number, or 0 if it isn't one (e.g. blank or "S"). */
export function parseSpellCost(cost) {
  const value = parseInt(String(cost ?? '').trim())
  return Number.isFinite(value) && value > 0 ? value : 0
}

/** @returns {{key: string, tracker: object, path: string} | null} the actor's Energy tracker */
function findEnergy(actor) {
  const trackers = actor?.system?.additionalresources?.tracker ?? {}
  const found = Object.entries(trackers).find(([, t]) => String(t?.alias ?? '').trim().toLowerCase() === 'energy')
  if (!found) return null
  const [key, tracker] = found
  return { key, tracker, path: `system.additionalresources.tracker.${key}` }
}

/**
 * Work out what paying `cost` from `source` would do, without changing anything.
 * @param {Actor} actor
 * @param {number} cost
 * @param {'energy'|'hp'} source
 */
export function planPayment(actor, cost, source) {
  const energy = findEnergy(actor)
  const energyBefore = energy ? Math.max(0, Number(energy.tracker.value) || 0) : 0
  const hpBefore = Number(actor.system.HP?.value) || 0

  const fromEnergy = source === 'energy' && energy ? Math.min(cost, energyBefore) : 0
  const fromHP = cost - fromEnergy

  return {
    cost,
    source,
    energyPath: energy?.path ?? null,
    energyName: energy?.tracker.name || 'Energy',
    fromEnergy,
    fromHP,
    energyBefore,
    energyAfter: energyBefore - fromEnergy,
    hpBefore,
    hpAfter: hpBefore - fromHP,
  }
}

/** One line describing a payment, e.g. "Energy 1 → 0, HP 12 → 10". */
export function describePayment(plan) {
  const parts = []
  if (plan.fromEnergy > 0) parts.push(`${plan.energyName} ${plan.energyBefore} → ${plan.energyAfter}`)
  if (plan.fromHP > 0) parts.push(`HP ${plan.hpBefore} → ${plan.hpAfter}`)
  return parts.join(', ')
}

/** Deduct a planned payment from the actor. */
export async function applyPayment(actor, plan) {
  const update = {}
  if (plan.fromEnergy > 0 && plan.energyPath) update[`${plan.energyPath}.value`] = plan.energyAfter
  if (plan.fromHP > 0) update['system.HP.value'] = plan.hpAfter
  if (Object.keys(update).length) await actor.update(update)
}

/**
 * Ask how to pay for a spell. Resolves to the chosen plan, or null if the window was cancelled.
 * @param {Actor} actor
 * @param {string} spellName
 * @param {number} cost
 * @param {{title?: string, intro?: string}} [options]
 */
export async function askSpellPayment(actor, spellName, cost, options = {}) {
  const escape = text => foundry.utils.escapeHTML(String(text ?? ''))
  const energyPlan = planPayment(actor, cost, 'energy')
  const hpPlan = planPayment(actor, cost, 'hp')
  const canUseEnergy = !!energyPlan.energyPath && energyPlan.energyBefore > 0

  const row = (label, plan) => `<li><strong>${escape(label)}:</strong> ${escape(describePayment(plan))}</li>`
  let content = `<p>${escape(
    options.intro ?? game.i18n.format('GURPS.spellCostIntro', { spell: spellName, cost })
  )}</p><ul>`
  if (canUseEnergy) {
    content += row(game.i18n.localize('GURPS.spellCostPayEnergy'), energyPlan)
    if (energyPlan.fromHP > 0)
      content += `<li class='hint'>${escape(
        game.i18n.format('GURPS.spellCostShort', { energy: energyPlan.fromEnergy, hp: energyPlan.fromHP })
      )}</li>`
  } else {
    content += `<li class='hint'>${escape(game.i18n.localize('GURPS.spellCostNoEnergy'))}</li>`
  }
  content += row(game.i18n.localize('GURPS.spellCostPayHP'), hpPlan)
  content += '</ul>'

  const buttons = []
  if (canUseEnergy)
    buttons.push({
      action: 'energy',
      label: 'GURPS.spellCostPayEnergy',
      icon: 'fa-solid fa-bolt',
      default: true,
      callback: () => 'energy',
    })
  buttons.push({
    action: 'hp',
    label: 'GURPS.spellCostPayHP',
    icon: 'fa-solid fa-heart',
    default: !canUseEnergy,
    callback: () => 'hp',
  })
  buttons.push({ action: 'cancel', label: 'GURPS.cancel', icon: 'fa-solid fa-xmark', callback: () => null })

  const choice = await foundry.applications.api.DialogV2.wait({
    window: { title: options.title ?? game.i18n.format('GURPS.spellCostTitle', { spell: spellName }) },
    content,
    buttons,
    rejectClose: false,
  })

  if (choice === 'energy') return energyPlan
  if (choice === 'hp') return hpPlan
  return null
}
