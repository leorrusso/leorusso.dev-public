import { useGLTF } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import {
  CapsuleCollider,
  RigidBody,
  useAfterPhysicsStep,
  useBeforePhysicsStep,
  useRapier,
  type RapierRigidBody,
} from '@react-three/rapier'
import { useEffect, useMemo, useRef } from 'react'
import { AnimationMixer, LoopRepeat, Vector3, type Group } from 'three'
import type { KinematicCharacterController } from '@dimforge/rapier3d-compat'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { SPAWN, destinations } from './content'
import { axis, input, sim } from './input'
import { enterZone, exitZone } from './zones'

const MODEL = '/models/character.glb'
/** Brisk stroll, in meters per second. */
const MOVE_SPEED = 1.85
/**
 * World distance covered by one full in-place walk cycle (two steps).
 * timeScale = speed * clipDuration / stride, so the feet match the ground.
 * The clip is about 1.07s; 1.36m keeps a 1.69m stride from skating.
 */
const STRIDE_PER_CYCLE = 1.36
const STEP = 1 / 60

const forward = new Vector3()
const right = new Vector3()
const desired = { x: 0, y: 0, z: 0 }
const stepPos = { x: 0, y: 0, z: 0 }
const stepLand = { x: 0, y: 0, z: 0 }
const stepRot = { x: 0, y: 0, z: 0, w: 1 }
const stepVel = { x: 0, y: 0, z: 0 }
const stepDown = { x: 0, y: -1, z: 0 }
/** Capsule center sits this far above the kinematic origin. */
const CAPSULE_CENTER_Y = 0.845
/** Lift used when the curb blocks horizontal movement. Clears the 0.18 m lip. */
const STEP_UP = 0.22
/** Forward nudge so the raised capsule lands past the lip, not back on the road. */
const STEP_NUDGE = 0.36

/**
 * The glTF root already has scale and the Z-up rotation. Do not rescale it.
 * A parent group only yaws the whole model toward the velocity.
 */
export default function Character({ onReady }: { onReady: () => void }) {
  const body = useRef<RapierRigidBody>(null)
  const yaw = useRef<Group>(null)
  const { scene, animations } = useGLTF(MODEL)
  const model = useMemo(() => {
    const cloned = clone(scene)
    cloned.traverse((obj) => {
      obj.frustumCulled = false
      const mesh = obj as { isMesh?: boolean; castShadow?: boolean; receiveShadow?: boolean }
      if (mesh.isMesh) {
        mesh.castShadow = true
        mesh.receiveShadow = true
      }
    })
    return cloned
  }, [scene])
  const mixer = useMemo(() => new AnimationMixer(model), [model])
  const clips = useMemo(() => {
    const idleClip = animations.find((clip) => clip.name === 'idle')
    const walkClip = animations.find((clip) => clip.name === 'walk')
    if (!idleClip || !walkClip) return null
    const idle = mixer.clipAction(idleClip)
    const walk = mixer.clipAction(walkClip)
    idle.setLoop(LoopRepeat, Infinity)
    walk.setLoop(LoopRepeat, Infinity)
    idle.enabled = true
    walk.enabled = true
    idle.play()
    walk.play()
    idle.setEffectiveWeight(1)
    walk.setEffectiveWeight(0)
    walk.timeScale = (MOVE_SPEED * (walkClip.duration || 1.033)) / STRIDE_PER_CYCLE
    return { idle, walk }
  }, [animations, mixer])
  const ctrl = useRef<KinematicCharacterController | null>(null)
  const movingRef = useRef(false)
  const stuck = useRef(0)
  const ready = useRef(false)
  const zoneRef = useRef<string | null>(null)
  const { world, rapier } = useRapier()
  const stepCapsule = useMemo(() => new rapier.Capsule(0.565, 0.28), [rapier])
  const camera = useThree((state) => state.camera)

  useFrame((_, dt) => {
    if (!clips) return
    const target = movingRef.current ? 1 : 0
    const current = clips.walk.getEffectiveWeight()
    const next = current + (target - current) * (1 - Math.exp(-12 * dt))
    clips.walk.setEffectiveWeight(next)
    clips.idle.setEffectiveWeight(1 - next)
    mixer.update(dt)
  })

  useEffect(() => {
    return () => {
      if (ctrl.current) {
        world.removeCharacterController(ctrl.current)
        ctrl.current = null
      }
    }
  }, [world])

  useBeforePhysicsStep(() => {
    const rigid = body.current
    if (!rigid) return
    const collider = rigid.numColliders() > 0 ? rigid.collider(0) : null
    if (!collider) return

    let controller = ctrl.current
    if (!controller) {
      controller = world.createCharacterController(0.02)
      controller.setSlideEnabled(true)
      controller.enableSnapToGround(0.38)
      controller.enableAutostep(0.3, 0.1, true)
      controller.setMaxSlopeClimbAngle(Math.PI / 3)
      controller.setApplyImpulsesToDynamicBodies(false)
      ctrl.current = controller
    }

    const elements = camera.matrixWorld.elements
    forward.set(elements[4], 0, elements[6])
    right.set(elements[0], 0, elements[2])
    if (forward.lengthSq() < 1e-5 || right.lengthSq() < 1e-5) return
    forward.normalize()
    right.normalize()

    let x = 0
    let z = 0
    const f = axis('f')
    const b = axis('b')
    const l = axis('l')
    const r = axis('r')
    if (f || b || l || r) {
      input.target = null
      x = right.x * (r - l) + forward.x * (f - b)
      z = right.z * (r - l) + forward.z * (f - b)
    }

    const position = rigid.translation()
    const px = position.x
    const py = position.y
    const pz = position.z

    if (x * x + z * z > 1e-4) {
      const length = Math.hypot(x, z)
      x /= length
      z /= length
    } else if (input.target) {
      x = input.target.x - px
      z = input.target.z - pz
      const length = Math.hypot(x, z)
      if (length < 0.35) {
        input.target = null
        x = 0
        z = 0
      } else {
        x /= length
        z /= length
      }
    }

    const moving = x * x + z * z > 0.2
    movingRef.current = moving
    desired.x = x * MOVE_SPEED * STEP
    desired.y = -3 * STEP
    desired.z = z * MOVE_SPEED * STEP
    controller.computeColliderMovement(collider, desired, rapier.QueryFilterFlags.EXCLUDE_SENSORS)
    const movement = controller.computedMovement()
    let mx = movement.x
    let my = movement.y
    let mz = movement.z
    const wanted = Math.hypot(desired.x, desired.z)
    const along = mx * x + mz * z
    if (controller.computedGrounded() && moving && wanted > 1e-4 && along < wanted * 0.6) {
      stepPos.x = px
      stepPos.y = py + CAPSULE_CENTER_Y + STEP_UP
      stepPos.z = pz
      stepVel.x = x * STEP_NUDGE
      stepVel.y = 0
      stepVel.z = z * STEP_NUDGE
      const blockedAhead = world.castShape(
        stepPos,
        stepRot,
        stepVel,
        stepCapsule,
        0,
        1,
        true,
        rapier.QueryFilterFlags.EXCLUDE_SENSORS,
        undefined,
        collider,
        rigid,
      )
      if (!blockedAhead) {
        stepLand.x = px + x * STEP_NUDGE
        stepLand.y = stepPos.y
        stepLand.z = pz + z * STEP_NUDGE
        // Only accept a surface just under the raised capsule. The road is ~0.22 m down
        // and must not count, or the step hops straight over the sidewalk.
        const ground = world.castShape(
          stepLand,
          stepRot,
          stepDown,
          stepCapsule,
          0,
          0.15,
          true,
          rapier.QueryFilterFlags.EXCLUDE_SENSORS,
          undefined,
          collider,
          rigid,
        )
        if (ground && ground.time_of_impact > 0.01) {
          mx = x * STEP_NUDGE
          my = STEP_UP - ground.time_of_impact
          mz = z * STEP_NUDGE
        }
      }
    }
    rigid.setNextKinematicTranslation({
      x: px + mx,
      y: py + my,
      z: pz + mz,
    })

    if (moving && mx * mx + mz * mz < 1e-6) {
      stuck.current += STEP
      if (stuck.current > 0.35) input.target = null
    } else {
      stuck.current = 0
    }

    const pivot = yaw.current
    if (pivot && moving) {
      const targetYaw = Math.atan2(x, z)
      let delta = targetYaw - pivot.rotation.y
      delta = Math.atan2(Math.sin(delta), Math.cos(delta))
      pivot.rotation.y += delta * (1 - Math.exp(-10 * STEP))
    }
  })

  useAfterPhysicsStep(() => {
    const rigid = body.current
    if (!rigid) return
    const position = rigid.translation()
    sim.x = position.x
    sim.y = position.y
    sim.z = position.z
    let found: string | null = null
    for (const dest of destinations) {
      const dx = position.x - dest.position[0]
      const dz = position.z - dest.position[2]
      const cos = Math.cos(dest.rotation)
      const sin = Math.sin(dest.rotation)
      const localX = dx * cos - dz * sin
      const localZ = dx * sin + dz * cos
      const [width, , depth] = dest.size
      if (Math.abs(localX) < width / 2 + 1.15 && Math.abs(localZ) < depth / 2 + 1.15) {
        found = dest.id
        break
      }
    }
    if (found !== zoneRef.current) {
      if (zoneRef.current) exitZone(zoneRef.current)
      if (found) enterZone(found)
      zoneRef.current = found
    }
    if (!ready.current) {
      ready.current = true
      onReady()
    }
  })

  return (
    <RigidBody
      ref={body}
      name="leo"
      type="kinematicPosition"
      colliders={false}
      lockRotations
      canSleep={false}
      position={[SPAWN.x, SPAWN.y, SPAWN.z]}
    >
      <CapsuleCollider args={[0.565, 0.28]} position={[0, 0.845, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]} raycast={() => null}>
        <circleGeometry args={[0.36, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <group ref={yaw}>
        <primitive object={model} />
      </group>
    </RigidBody>
  )
}

useGLTF.preload(MODEL)
