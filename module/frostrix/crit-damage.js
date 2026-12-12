import * as Settings from '../../lib/miscellaneous-settings.js'

/**
 * Frostrix fork: Critical Damage.
 *
 * A critical success on an attack or spell roll "arms" the rolling actor (for an unlinked token, its own copy).
 * The next damage roll that actor makes is marked as critical, which the Apply Damage Dialog uses to double the
 * rolled damage before barrier, DR and wounding (checkbox, on by default for marked damage).
 *
 * The armed state is cleared by:
 * - the next damage roll (which uses it),
 * - the next attack or spell roll that isn't a critical success (that roll's damage is its own),
 * - the turn changing, in combat. Out of combat it waits for the next damage roll.
 */

const FLAG = 'frostrixCrit'

/**
 * Arm the actor's crit for the current turn. Used when a spell that was a critical success finishes channeling, so
 * the crit carries over from the turn it was rolled to the turn it's ready.
 */
export async function armCritNow(actor) {
  if (!(actor instanceof Actor) || !isCritDamageEnabled()) return
  await actor.setFlag(Settings.SYSTEM_NAME, FLAG, currentTurnStamp())
}

export const isCritDamageEnabled = () =>
  !!game.settings.get(Settings.SYSTEM_NAME, Settings.SETTING_CRIT_DOUBLE_DAMAGE)

/** Where we are in combat, so an armed crit can expire when the turn changes. */
function currentTurnStamp() {
  const combat = game.combat
  if (!combat?.started) return { combatId: null, round: null, turn: null }
  return { combatId: combat.id, round: combat.round, turn: combat.turn }
}

function sameTurn(stamp) {
  const now = currentTurnStamp()
  return stamp?.combatId === now.combatId && stamp?.round === now.round && stamp?.turn === now.turn
}

/**
 * Called after an attack or spell roll. A critical success arms the actor; any other result clears it.
 * @param {Actor} actor
 * @param {boolean} isCritSuccess
 */
export async function recordAttackOrSpellRoll(actor, isCritSuccess) {
  if (!(actor instanceof Actor) || !actor.isOwner) return
  if (isCritSuccess && isCritDamageEnabled()) {
    await actor.setFlag(Settings.SYSTEM_NAME, FLAG, currentTurnStamp())
  } else if (actor.getFlag(Settings.SYSTEM_NAME, FLAG)) {
    await actor.unsetFlag(Settings.SYSTEM_NAME, FLAG)
  }
}

/**
 * Called when a damage roll is made. Returns true if this damage should be marked critical, and clears the armed
 * state either way, so a crit only ever doubles one damage roll.
 * @param {Actor} actor
 * @returns {Promise<boolean>}
 */
export async function consumeCritForDamage(actor) {
  if (!(actor instanceof Actor)) return false
  const stamp = actor.getFlag(Settings.SYSTEM_NAME, FLAG)
  if (!stamp) return false
  if (actor.isOwner) await actor.unsetFlag(Settings.SYSTEM_NAME, FLAG)
  return isCritDamageEnabled() && sameTurn(stamp)
}

/**
 * A plain 3d6 roll (no skill to roll against) is a critical success on a dice total of 3 or 4.
 * @param {Roll} roll
 */
export function isPlain3d6Crit(roll) {
  const dice = roll?.dice ?? []
  if (dice.length !== 1) return false
  const die = dice[0]
  if (die.number !== 3 || die.faces !== 6) return false
  const total = die.results.filter(r => r.active !== false).reduce((sum, r) => sum + r.result, 0)
  return total <= 4
}
