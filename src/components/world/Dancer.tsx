import { useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { CapsuleCollider, RigidBody } from '@react-three/rapier'
import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { Box3, LoopRepeat, Mesh, SRGBColorSpace, Vector3, type Object3D } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { DANCER_HEIGHT, DANCER_MODEL, DANCER_POSITION, DANCER_YAW } from './dancerAssets'
import { getDancerState, setDancerNear, subscribeDancer } from './dancerState'
import { sim } from './input'

const DANCE_RANGE = 2.8
const FADE = 0.45

function fit(source: Object3D, height: number) {
  const fitted = clone(source)
  fitted.traverse((obj) => {
    const mesh = obj as Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const mat of list) {
      const mapped = mat as { map?: { colorSpace: string } | null }
      if (mapped.map) mapped.map.colorSpace = SRGBColorSpace
    }
  })
  fitted.updateMatrixWorld(true)
  const size = new Box3().setFromObject(fitted).getSize(new Vector3())
  fitted.scale.multiplyScalar(height / Math.max(size.y, 0.001))
  fitted.updateMatrixWorld(true)
  const box = new Box3().setFromObject(fitted)
  fitted.position.x -= (box.min.x + box.max.x) / 2
  fitted.position.z -= (box.min.z + box.max.z) / 2
  fitted.position.y -= box.min.y
  return fitted
}

/**
 * The ranger GLB already contains the Mixamo clips named "idle" and "dance".
 * They play on that skeleton. Nothing is retargeted from an FBX.
 */
export default function Dancer() {
  const gltf = useGLTF(DANCER_MODEL)
  const model = useMemo(() => fit(gltf.scene, DANCER_HEIGHT), [gltf.scene])
  const { actions } = useAnimations(gltf.animations, model)
  const dancing = useSyncExternalStore(subscribeDancer, getDancerState, getDancerState).dancing
  useEffect(() => {
    const idle = actions.idle
    const dance = actions.dance
    const next = dancing ? dance : idle
    const prev = dancing ? idle : dance
    if (!next) return
    prev?.fadeOut(FADE)
    next.reset().fadeIn(FADE).setLoop(LoopRepeat, Infinity).play()
    return () => {
      next.fadeOut(FADE)
    }
  }, [actions, dancing])
  useFrame(() => {
    const dx = sim.x - DANCER_POSITION[0]
    const dz = sim.z - DANCER_POSITION[2]
    setDancerNear(dx * dx + dz * dz < DANCE_RANGE * DANCE_RANGE)
  })
  return (
    <RigidBody type="fixed" colliders={false} position={DANCER_POSITION} rotation={[0, DANCER_YAW, 0]}>
      <CapsuleCollider args={[0.55, 0.22]} position={[0, 0.77, 0]} />
      <primitive object={model} />
    </RigidBody>
  )
}
