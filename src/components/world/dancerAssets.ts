import { SIDEWALK_CENTER_X } from './street'

export const DANCER_MODEL = '/models/characters/ranger.glb'

export type DanceChoice = 'a' | 'b' | 'alternate'

/**
 * Right sidewalk, between the payphone (z 4.4) and the first repeated garage (z 16).
 * x 6.3 is the sidewalk center: curb at 3.8, outer edge at 8.8. Palms sit near x 15
 * and the parked cars stay on the road at x ±2.6, so this spot is clear.
 * Yaw -π/2 points her face (-X, the street).
 */
export const DANCER_POSITION: [number, number, number] = [SIDEWALK_CENTER_X, 0.18, 10]
export const DANCER_YAW = -Math.PI / 2

/** Standing height after fit, meters. Feet land on the sidewalk. */
export const DANCER_HEIGHT = 1.65
