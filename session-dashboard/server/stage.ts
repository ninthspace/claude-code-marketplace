import { access, constants } from 'node:fs/promises'
import { join } from 'node:path'
import type { Runner } from './snapshot.ts'

/** The stagekeeper stage in front: its label and its colour as `#RRGGBB`. */
export type Stage = { label: string; colour: string }

/**
 * The current stagekeeper stage, from `stagekeeper list --json`, when stagekeeper is installed at
 * `{home}/.local/bin/stagekeeper`. Gives `undefined`, never an error, when the binary is absent or
 * fails, its output is not JSON, its agent is not running, or no stage is current; the runner is
 * not called when the binary is absent.
 */
export async function readStage(home: string, run: Runner): Promise<Stage | undefined> {
  const binary = join(home, '.local', 'bin', 'stagekeeper')

  try {
    await access(binary, constants.X_OK)
  } catch {
    return undefined
  }

  let data: { agentRunning?: unknown; stages?: unknown }

  try {
    data = JSON.parse((await run(binary, ['list', '--json'], { cwd: home })).stdout)
  } catch {
    return undefined
  }

  if (data === null || typeof data !== 'object' || data.agentRunning !== true || !Array.isArray(data.stages)) return undefined
  const current = data.stages.find(s => s !== null && typeof s === 'object' && s.current === true)
  // The colour goes into a style attribute on the page, so only a plain hex colour is passed on.
  if (!current || typeof current.label !== 'string' || typeof current.colour !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(current.colour)) return undefined

  return { label: current.label, colour: current.colour }
}
