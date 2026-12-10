/** Beach end of the roadway. The street only grows toward +Z. */
export const STREET_Z0 = -12
/** One length drives the road, sidewalks, ramps, markings, and the far wall. */
export const STREET_LENGTH = 48
export const STREET_Z1 = STREET_Z0 + STREET_LENGTH
export const STREET_CENTER_Z = (STREET_Z0 + STREET_Z1) / 2

export const ROAD_WIDTH = 7.2
/** Street-facing curb. Widening the sidewalk does not move this edge. */
export const CURB_X = 3.8
export const SIDEWALK_WIDTH = 5
export const SIDEWALK_OUTER = CURB_X + SIDEWALK_WIDTH
export const SIDEWALK_CENTER_X = CURB_X + SIDEWALK_WIDTH / 2

export const DASH_SPACING = 1.4

/** Center dashes from 2 m inside each end, on the original 1.4 m pitch. */
export const DASH_Z = Array.from(
  { length: Math.floor((STREET_LENGTH - 4) / DASH_SPACING) + 1 },
  (_, i) => STREET_Z0 + 2 + i * DASH_SPACING,
)
