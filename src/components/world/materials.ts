import { Mesh, SRGBColorSpace, type Material, type Object3D, type Texture } from 'three'

const presets = {
  building: { roughness: 0.74, metalness: 0.04, envMapIntensity: 0.62 },
  palm: { roughness: 0.82, metalness: 0, envMapIntensity: 0.4 },
  car: { roughness: 0.48, metalness: 0.12, envMapIntensity: 0.85 },
} as const

/** Tripo exports one textured mesh. Keep the albedo in sRGB and the response soft like the pastel light. */
export function tuneTripo(root: Object3D, preset: keyof typeof presets): void {
  const spec = presets[preset]
  root.traverse((obj) => {
    const mesh = obj as Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const mat of list) {
      const m = mat as Material & {
        map?: Texture | null
        roughness?: number
        metalness?: number
        envMapIntensity?: number
      }
      if (m.map) m.map.colorSpace = SRGBColorSpace
      if ('roughness' in m) {
        m.roughness = spec.roughness
        m.metalness = spec.metalness
        m.envMapIntensity = spec.envMapIntensity
      }
    }
  })
}
