import { useTexture } from '@react-three/drei'
import { useLayoutEffect, useMemo } from 'react'
import { NoColorSpace, RepeatWrapping, SRGBColorSpace, Texture } from 'three'

export type SurfaceName = 'asphalt' | 'paving' | 'sand' | 'stucco' | 'bark'

/** Poly Haven CC0 maps, stored as WebP. Roughness and normals stay in linear space. */
export function useSurface(name: SurfaceName) {
  const [map, normalMap, roughnessMap] = useTexture([
    `/textures/${name}_diff.webp`,
    `/textures/${name}_nor.webp`,
    `/textures/${name}_rough.webp`,
  ])
  useLayoutEffect(() => {
    for (const tex of [map, normalMap, roughnessMap]) {
      tex.wrapS = RepeatWrapping
      tex.wrapT = RepeatWrapping
      tex.anisotropy = 8
    }
    map.colorSpace = SRGBColorSpace
    normalMap.colorSpace = NoColorSpace
    roughnessMap.colorSpace = NoColorSpace
  }, [map, normalMap, roughnessMap])
  return useMemo(() => ({ map, normalMap, roughnessMap }), [map, normalMap, roughnessMap])
}

export function tile(tex: Texture, x: number, y: number): Texture {
  const copy = tex.clone()
  copy.wrapS = RepeatWrapping
  copy.wrapT = RepeatWrapping
  copy.repeat.set(x, y)
  copy.needsUpdate = true
  return copy
}
