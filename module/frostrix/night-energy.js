import * as Settings from '../../lib/miscellaneous-settings.js'

/**
 * Frostrix fork: Night Energy.
 *
 * When a scene's darkness reaches the threshold (Frostrix Fork Settings, default 1 = full darkness), every token on
 * that scene with an Energy tracker (alias "energy") has its max Energy doubled and its current Energy filled to the
 * new max. A token placed on a scene that is already dark gets the same treatment. When the scene drops below the
 * threshold again, the original max is restored and current Energy is halved, rounded down, capped at that max.
 *
 * The change is made on the token's actor:
 * - Unlinked tokens (e.g. one NPC actor placed several times) each have their own copy of the actor data, so each
 *   token is doubled and restored on its own.
 * - Linked tokens share the character's data, so the character is doubled once, however many of its tokens are on
 *   dark scenes, and restored once none of them are.
 *
 * The original max is saved in flags.gurps.frostrixNightEnergy, which also marks a token as doubled. Only the
 * active GM's client makes changes, so an update is never applied twice.
 */

const FLAG = 'frostrixNightEnergy'

const isEnabled = () => !!game.settings.get(Settings.SYSTEM_NAME, Settings.SETTING_NIGHT_ENERGY)

function threshold() {
  const value = Number(game.settings.get(Settings.SYSTEM_NAME, Settings.SETTING_NIGHT_ENERGY_THRESHOLD))
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 1
}

/**
 * True if the scene's saved darkness is at or above the threshold.
 *
 * Reads the saved value (`_source`), not `scene.environment.darknessLevel`: while the Transition to Darkness or
 * Daylight animation plays, Foundry overwrites that field with the on-screen darkness every frame, so right after
 * the update it still holds the old value.
 */
export function isNight(scene) {
  const darkness = Number(scene?._source?.environment?.darknessLevel ?? scene?.environment?.darknessLevel ?? 0)
  return darkness >= threshold() - 1e-6
}

/** Only one client should write the updates: the active GM (or any GM if Foundry doesn't report one). */
function isResponsibleGM() {
  if (!game.user?.isGM) return false
  const activeGM = game.users?.activeGM
  return activeGM ? activeGM.isSelf : true
}

/** @returns {[string, object] | null} the key and data of the actor's Energy tracker */
function findEnergyTracker(actor) {
  const trackers = actor?.system?.additionalresources?.tracker ?? {}
  const found = Object.entries(trackers).find(
    ([, tracker]) => String(tracker?.alias ?? '').trim().toLowerCase() === 'energy'
  )
  return found ?? null
}

/** Double the token's max Energy and fill it, unless it's already doubled. */
export async function applyNightEnergy(tokenDoc) {
  const actor = tokenDoc?.actor
  if (!actor || actor.getFlag(Settings.SYSTEM_NAME, FLAG)) return

  const found = findEnergyTracker(actor)
  if (!found) return

  const [key, tracker] = found
  const originalMax = Number(tracker.max) || 0
  if (originalMax <= 0) return

  const nightMax = originalMax * 2
  const before = `${Number(tracker.value) || 0}/${originalMax}`
  const path = `system.additionalresources.tracker.${key}`
  await actor.update({
    [`${path}.max`]: nightMax,
    [`${path}.value`]: nightMax,
    [`flags.${Settings.SYSTEM_NAME}.${FLAG}`]: { key, originalMax },
  })
  return { name: tokenDoc.name, before, after: `${nightMax}/${nightMax}` }
}

/** A linked character stays doubled while any of its tokens is on another scene that's still dark. */
function linkedActorStillAtNight(actor, exceptScene) {
  return (game.scenes ?? []).some(
    scene =>
      scene !== exceptScene &&
      isNight(scene) &&
      scene.tokens.some(token => token.actorLink && token.actorId === actor.id)
  )
}

/** Restore the saved max Energy and halve current Energy, if the token was doubled. */
export async function restoreDayEnergy(tokenDoc) {
  const actor = tokenDoc?.actor
  const state = actor?.getFlag(Settings.SYSTEM_NAME, FLAG)
  if (!state) return
  if (tokenDoc.actorLink && linkedActorStillAtNight(actor, tokenDoc.parent)) return

  const update = { [`flags.${Settings.SYSTEM_NAME}.${FLAG}`]: null }
  const tracker = actor.system?.additionalresources?.tracker?.[state.key]
  let result = null
  if (tracker) {
    const max = Number(state.originalMax) || 0
    const value = Math.min(Math.floor((Number(tracker.value) || 0) / 2), max)
    const path = `system.additionalresources.tracker.${state.key}`
    update[`${path}.max`] = max
    update[`${path}.value`] = value
    result = { name: tokenDoc.name, before: `${Number(tracker.value) || 0}/${Number(tracker.max) || 0}`, after: `${value}/${max}` }
  }
  await actor.update(update)
  return result
}

/**
 * Post a public chat message listing the tokens whose Energy changed. Nothing is posted if no token changed, so
 * re-syncing a scene that's already up to date stays quiet.
 * @param {'night' | 'day' | 'placed'} kind
 * @param {object} scene
 * @param {{name: string, before: string, after: string}[]} changes
 */
async function announce(kind, scene, changes) {
  const changed = changes.filter(Boolean)
  if (changed.length === 0) return

  const escape = text => foundry.utils.escapeHTML(String(text ?? ''))
  const speaker = { alias: game.i18n.localize('GURPS.nightEnergyChatSpeaker') }
  const icon = kind === 'day' ? 'fa-sun' : 'fa-moon'
  const sceneName = scene?.name ?? ''
  const line = key => `<p><i class='fa-solid ${icon}'></i> ${escape(game.i18n.format(key, { scene: sceneName }))}</p>`

  // Public: everyone learns the effect happened, but not which tokens it touched. A token placed at night gets no
  // public message, since that would reveal that a (possibly hidden) token was just placed.
  if (kind !== 'placed') {
    const publicKey = kind === 'day' ? 'GURPS.nightEnergyChatDayPublic' : 'GURPS.nightEnergyChatNightPublic'
    await ChatMessage.create({ speaker, content: `<div class='gga-chat-message'>${line(publicKey)}</div>` })
  }

  // GM only: which tokens changed, with Energy before and after.
  const gmKey = {
    night: 'GURPS.nightEnergyChatNight',
    day: 'GURPS.nightEnergyChatDay',
    placed: 'GURPS.nightEnergyChatPlaced',
  }[kind]
  const rows = changed
    .map(c => `<li><strong>${escape(c.name)}</strong>: ${escape(c.before)} &rarr; ${escape(c.after)}</li>`)
    .join('')
  await ChatMessage.create({
    speaker,
    whisper: ChatMessage.getWhisperRecipients('GM').map(user => user.id),
    content: `<div class='gga-chat-message'>${line(gmKey)}<ul>${rows}</ul></div>`,
  })
}

/**
 * Bring every token on the scene in line with its darkness. Safe to run repeatedly: doubled tokens are skipped at
 * night and undoubled ones during the day. Restoring runs even with the feature turned off, so turning it off at
 * night doesn't leave tokens stuck doubled.
 */
export async function syncSceneEnergy(scene) {
  const night = isEnabled() && isNight(scene)
  const changes = []
  for (const tokenDoc of scene.tokens) {
    try {
      changes.push(night ? await applyNightEnergy(tokenDoc) : await restoreDayEnergy(tokenDoc))
    } catch (err) {
      console.error(`GURPS | Night Energy: could not update token ${tokenDoc.name} (${tokenDoc.id})`, err)
    }
  }
  await announce(night ? 'night' : 'day', scene, changes)
}

async function syncAllScenes() {
  for (const scene of game.scenes ?? []) await syncSceneEnergy(scene)
}

// On world load, bring every scene in line with its saved darkness. Fixes a world that was saved mid-change, or one
// whose darkness was changed while this feature was off or not yet installed.
Hooks.once('ready', () => {
  if (!isResponsibleGM()) return
  syncAllScenes().catch(err => console.error('GURPS | Night Energy: could not sync scenes on load', err))
})

Hooks.on('updateScene', (scene, changes) => {
  if (!foundry.utils.hasProperty(changes, 'environment.darknessLevel')) return
  if (!isResponsibleGM()) return
  syncSceneEnergy(scene)
})

Hooks.on('createToken', tokenDoc => {
  if (!isResponsibleGM() || !isEnabled()) return
  if (!isNight(tokenDoc.parent)) return
  applyNightEnergy(tokenDoc)
    .then(change => announce('placed', tokenDoc.parent, [change]))
    .catch(err => console.error('GURPS | Night Energy: could not update new token', err))
})

// Turning the feature on or off, or moving the threshold, re-checks every scene.
Hooks.on('updateSetting', setting => {
  const keys = [Settings.SETTING_NIGHT_ENERGY, Settings.SETTING_NIGHT_ENERGY_THRESHOLD].map(
    key => `${Settings.SYSTEM_NAME}.${key}`
  )
  if (!keys.includes(setting.key)) return
  if (!isResponsibleGM()) return
  syncAllScenes()
})
