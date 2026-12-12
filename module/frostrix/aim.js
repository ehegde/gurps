import * as Settings from '../../lib/miscellaneous-settings.js'
import { TokenActions } from '../token-actions.js'

/**
 * Frostrix fork: losing your aim (B364).
 *
 * While a token is on the Aim maneuver:
 * - making an active defense spoils the aim automatically;
 * - being injured calls for a Will roll; failing (or cancelling) it spoils the aim.
 * A spoiled aim loses the bonuses built up so far, and that turn of aiming doesn't count.
 */

const isEnabled = () => !!game.settings.get(Settings.SYSTEM_NAME, Settings.SETTING_AIM_INTERRUPT)

const escape = text => foundry.utils.escapeHTML(String(text ?? ''))

async function postMessage(actor, icon, key) {
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class='gga-chat-message'><p><i class='fa-solid ${icon}'></i> ${escape(
      game.i18n.format(key, { name: actor.name })
    )}</p></div>`,
  })
}

const isAiming = actor => foundry.utils.getProperty(actor, 'system.conditions.maneuver') === 'aim'

/**
 * @param {Actor} actor
 * @param {'injured'|'defense'} reason
 */
export async function checkAimInterrupt(actor, reason) {
  if (!isEnabled() || !actor || !isAiming(actor)) return
  if (reason !== 'injured' && reason !== 'defense') return
  if (actor._frostrixAimCheck) return // the Will roll itself must not trigger another check
  actor._frostrixAimCheck = true
  try {
    const token = actor.getActiveTokens?.()[0]
    const actions = token ? await TokenActions.fromToken(token) : await TokenActions.fromActor(actor)
    if (!actions) return

    if (reason === 'defense') {
      await actions.spoilAim()
      await postMessage(actor, 'fa-crosshairs', 'GURPS.aimSpoiledDefense')
      return
    }

    await postMessage(actor, 'fa-triangle-exclamation', 'GURPS.aimInterruptInjured')
    const kept = await GURPS.executeOTF('Will', false, null, actor)
    if (kept) {
      await postMessage(actor, 'fa-check', 'GURPS.aimKept')
    } else {
      await actions.spoilAim()
      await postMessage(actor, 'fa-crosshairs', 'GURPS.aimSpoiledInjured')
    }
  } finally {
    delete actor._frostrixAimCheck
  }
}
