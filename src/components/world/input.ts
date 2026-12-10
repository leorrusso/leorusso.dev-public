import type { Vector3 } from 'three'
import { SPAWN } from './content'

/** Latest simulated feet position. The camera reads this; the character writes it. */
export const sim = { x: SPAWN.x, y: SPAWN.y, z: SPAWN.z }

/**
 * Mutable input. Keyboard and the on-screen pad write here; the character reads it
 * inside the physics step. Kept off React state so movement is not a render.
 */
export const input = {
  keyboard: { f: 0, b: 0, l: 0, r: 0 },
  pad: { f: 0, b: 0, l: 0, r: 0 },
  target: null as Vector3 | null,
}

export function axis(name: 'f' | 'b' | 'l' | 'r'): number {
  return Math.max(input.keyboard[name], input.pad[name])
}
