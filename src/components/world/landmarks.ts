/**
 * Swappable Tripo meshes for the six landmarks.
 *
 * Drop a file at `url`. Until it exists (or if it fails to parse) the page
 * keeps the built-in placeholder. `scale`, `rotation`, and `offset` apply
 * only to the glTF root so a Tripo export can be stood on the landmark origin
 * without touching the placeholder. Sign mounts stay in meters in that same
 * landmark space, on the blank panels — they are not scaled with the file.
 *
 * Landmark +Z is the street facade (the destination yaw already turns it
 * toward the road). Y is up.
 */
export type LandmarkId = 'sobre' | 'trabalho' | 'stack' | 'blog' | 'contato' | 'salvavidas'

export interface SignMount {
  position: [number, number, number]
  rotation?: [number, number, number]
  width: number
  color: string
}

export interface LandmarkSlot {
  id: LandmarkId
  url: string
  scale: number
  rotation: [number, number, number]
  offset: [number, number, number]
  signs: SignMount[]
}

export const landmarkSlots: Record<LandmarkId, LandmarkSlot> = {
  sobre: {
    id: 'sobre',
    url: '/models/landmarks/sobre.glb',
    scale: 4.7,
    rotation: [0, 0, 0],
    offset: [0, 0, 0],
    signs: [{ position: [-0.15, 2.55, 1.98], width: 2.2, color: '#ff4ad8' }],
  },
  trabalho: {
    id: 'trabalho',
    url: '/models/landmarks/trabalho.glb',
    scale: 7.6,
    rotation: [0, 0, 0],
    offset: [0, 0, 0],
    signs: [{ position: [0.2, 2.7, 3.3], width: 2.8, color: '#8cf6ff' }],
  },
  stack: {
    id: 'stack',
    url: '/models/landmarks/stack.glb',
    scale: 4.6,
    rotation: [0, 0, 0],
    offset: [0, 0, 0],
    signs: [{ position: [1.05, 2.15, 1.78], width: 1.7, color: '#ff4ad8' }],
  },
  blog: {
    id: 'blog',
    url: '/models/landmarks/blog.glb',
    scale: 2.35,
    rotation: [0, 0, 0],
    offset: [0, 0, 0],
    signs: [{ position: [0, 2.05, 0.95], width: 1.45, color: '#ff4ad8' }],
  },
  contato: {
    id: 'contato',
    url: '/models/landmarks/contato.glb',
    scale: 1.9,
    rotation: [0, 0, 0],
    offset: [0, 0, 0],
    signs: [{ position: [0, 1.55, 0.52], width: 0.8, color: '#7af6ff' }],
  },
  salvavidas: {
    id: 'salvavidas',
    url: '/models/landmarks/salvavidas.glb',
    scale: 1,
    rotation: [0, 0, 0],
    offset: [0, 0, 0],
    signs: [],
  },
}

/** The glTF is served from public/. A failed load falls back to the placeholder. */
export function landmarkLoader(id: LandmarkId): () => Promise<string> {
  return () => Promise.resolve(landmarkSlots[id].url)
}
