import { RoundedBox, useGLTF, useTexture } from '@react-three/drei'
import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  Box3,
  DoubleSide,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  NoColorSpace,
  Object3D,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
} from 'three'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import type { Destination } from './content'
import { LandmarkSlotView } from './LandmarkSlot'
import type { LandmarkId } from './landmarks'
import { NeonSign } from './labels'
import { tuneTripo } from './materials'
import { scenery } from './scenery'
import { useSurface } from './surfaces'

function fitted(source: Object3D, height: number) {
  const clone = source.clone(true)
  clone.traverse((obj) => {
    const mesh = obj as Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true
  })
  clone.updateMatrixWorld(true)
  const size = new Box3().setFromObject(clone).getSize(new Vector3())
  clone.scale.multiplyScalar(height / Math.max(size.y, 0.001))
  clone.updateMatrixWorld(true)
  const box = new Box3().setFromObject(clone)
  clone.position.x -= (box.min.x + box.max.x) / 2
  clone.position.z -= (box.min.z + box.max.z) / 2
  clone.position.y -= box.min.y
  return clone
}

function Stucco({
  args,
  position,
  color,
  radius = 0.1,
}: {
  args: [number, number, number]
  position: [number, number, number]
  color: string
  radius?: number
}) {
  const maps = useSurface('stucco')
  return (
    <RoundedBox args={args} radius={radius} smoothness={4} position={position} castShadow receiveShadow>
      <meshStandardMaterial
        color={color}
        {...maps}
        emissive={color}
        emissiveIntensity={0.18}
        roughness={0.72}
        metalness={0.02}
      />
    </RoundedBox>
  )
}

function StripedAwning({ width, y, z }: { width: number; y: number; z: number }) {
  const stripes = 8
  const stripe = width / stripes
  return (
    <group position={[0, y, z]} rotation={[0.42, 0, 0]}>
      {Array.from({ length: stripes }, (_, i) => (
        <mesh key={i} position={[-width / 2 + stripe * (i + 0.5), 0, 0]} castShadow>
          <boxGeometry args={[stripe * 0.98, 0.07, 1.25]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#ff4d90' : '#fff7fb'} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

function WindowGrid({
  front,
  cols,
  rows,
  gapX = 0.52,
  gapY = 0.7,
}: {
  front: number
  cols: number[]
  rows: number[]
  gapX?: number
  gapY?: number
}) {
  return (
    <>
      {rows.map((y) =>
        cols.map((x) => (
          <mesh key={`${x}-${y}`} position={[x, y, front]}>
            <planeGeometry args={[gapX, gapY]} />
            <meshStandardMaterial
              color="#b7e7f2"
              emissive="#8ae7ff"
              emissiveIntensity={0.45}
              roughness={0.05}
              metalness={0.65}
            />
          </mesh>
        )),
      )}
    </>
  )
}

function SobrePlaceholder({ label }: { label: string }) {
  const front = 1.66
  return (
    <group>
      <Stucco args={[4.15, 4.65, 3.15]} position={[0, 2.32, 0]} color="#ff86bc" />
      <mesh position={[0, 4.55, 0]} castShadow>
        <boxGeometry args={[4.35, 0.16, 3.35]} />
        <meshStandardMaterial color="#ffd0e4" roughness={0.5} />
      </mesh>
      <mesh position={[-1.95, 2.4, front]}>
        <boxGeometry args={[0.08, 4.2, 0.06]} />
        <meshBasicMaterial color="#ff4ad8" toneMapped={false} />
      </mesh>
      <mesh position={[1.95, 2.4, front]}>
        <boxGeometry args={[0.06, 4.0, 0.05]} />
        <meshBasicMaterial color="#5cefff" toneMapped={false} />
      </mesh>
      <StripedAwning width={3.55} y={1.85} z={front + 0.28} />
      <mesh position={[0.15, 0.85, front + 0.02]}>
        <planeGeometry args={[0.85, 1.45]} />
        <meshStandardMaterial color="#4a2a38" roughness={0.55} />
      </mesh>
      <WindowGrid front={front + 0.02} cols={[-1.2, 1.25]} rows={[3.15]} />
      <WindowGrid front={front + 0.02} cols={[-1.2]} rows={[1.15]} gapX={0.55} gapY={0.7} />
      <NeonSign text={label} color="#ff4ad8" position={[-0.2, 2.55, front + 0.08]} width={2.45} />
      {[-1.55, 1.55].map((x) => (
        <group key={x} position={[x, 0, front + 0.85]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.18, 0.32, 8]} />
            <meshStandardMaterial color="#f3e6d4" />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <sphereGeometry args={[0.28, 8, 6]} />
            <meshStandardMaterial color="#2f9a55" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function TrabalhoPlaceholder({ label }: { label: string }) {
  const front = 1.78
  return (
    <group>
      <Stucco args={[4.35, 4.4, 3.4]} position={[0, 2.2, 0]} color="#d7f1f8" />
      <Stucco args={[3.35, 3.5, 2.9]} position={[0, 6.05, 0]} color="#c5e4f0" radius={0.08} />
      <mesh position={[0, 7.9, 0]} castShadow>
        <boxGeometry args={[3.6, 0.18, 3.15]} />
        <meshStandardMaterial color="#f7fbff" />
      </mesh>
      <mesh position={[-1.9, 3.9, front + 0.02]}>
        <boxGeometry args={[0.1, 6.4, 0.08]} />
        <meshBasicMaterial color="#ff4ad8" toneMapped={false} />
      </mesh>
      <mesh position={[-1.62, 3.7, front + 0.02]}>
        <boxGeometry args={[0.07, 5.8, 0.06]} />
        <meshBasicMaterial color="#3de9ff" toneMapped={false} />
      </mesh>
      <mesh position={[0.2, 4.35, front + 0.04]}>
        <boxGeometry args={[2.4, 0.06, 0.04]} />
        <meshBasicMaterial color="#7af0ff" toneMapped={false} />
      </mesh>
      <WindowGrid
        front={front + 0.02}
        cols={[-0.45, 0.55, 1.45]}
        rows={[1.35, 2.85, 4.35, 5.85, 7.05]}
        gapX={0.46}
        gapY={0.62}
      />
      <mesh position={[0.55, 3.15, front + 0.35]} castShadow>
        <boxGeometry args={[2.3, 0.08, 0.7]} />
        <meshStandardMaterial color="#f4f8fa" />
      </mesh>
      <NeonSign text={label} color="#8cf6ff" position={[0.15, 4.55, front + 0.1]} width={3.2} />
    </group>
  )
}

function StackPlaceholder({ label }: { label: string }) {
  const front = 1.86
  return (
    <group>
      <Stucco args={[4.9, 3.45, 3.55]} position={[0, 1.72, 0]} color="#e4d4f4" />
      <mesh position={[0, 3.5, 0]} castShadow>
        <boxGeometry args={[5.15, 0.16, 3.75]} />
        <meshStandardMaterial color="#f6efff" />
      </mesh>
      <mesh position={[-0.55, 1.35, front + 0.04]}>
        <boxGeometry args={[2.35, 2.15, 0.08]} />
        <meshStandardMaterial color="#6a6274" roughness={0.5} />
      </mesh>
      {[0.55, 1.05, 1.55, 2.05].map((y) => (
        <mesh key={y} position={[-0.55, y, front + 0.09]}>
          <boxGeometry args={[2.15, 0.045, 0.03]} />
          <meshStandardMaterial color="#8d8498" metalness={0.4} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[-0.55, 1.4, front + 0.12]}>
        <boxGeometry args={[2.7, 2.55, 0.045]} />
        <meshBasicMaterial color="#ff4ad8" toneMapped={false} />
      </mesh>
      <mesh position={[-0.55, 1.4, front + 0.15]}>
        <boxGeometry args={[2.4, 2.2, 0.02]} />
        <meshStandardMaterial color="#5c5568" />
      </mesh>
      <NeonSign text={label} color="#ff4ad8" position={[1.25, 2.05, front + 0.1]} width={1.85} />
    </group>
  )
}

function BlogPlaceholder({ label }: { label: string }) {
  const front = 1.12
  return (
    <group>
      <Stucco args={[2.15, 1.7, 2.05]} position={[0, 0.85, 0]} color="#f3d2b4" radius={0.05} />
      <mesh position={[0, 1.15, front + 0.02]}>
        <planeGeometry args={[1.7, 1.15]} />
        <meshStandardMaterial color="#1a120e" roughness={0.25} metalness={0.25} emissive="#ffb36a" emissiveIntensity={0.35} />
      </mesh>
      {[-0.48, 0.02, 0.5].map((x, i) => (
        <mesh key={x} position={[x, 1.2, front + 0.04]}>
          <boxGeometry args={[0.34, 0.78, 0.04]} />
          <meshStandardMaterial color={['#ff4f8a', '#3de9ff', '#ffd36a'][i]} />
        </mesh>
      ))}
      <StripedAwning width={2.35} y={1.78} z={front + 0.2} />
      <mesh position={[0, 2.15, front - 0.05]} castShadow>
        <boxGeometry args={[1.7, 0.08, 0.12]} />
        <meshStandardMaterial color="#2a2030" />
      </mesh>
      <NeonSign text={label} color="#ff4ad8" position={[0, 2.22, front + 0.1]} width={1.55} />
    </group>
  )
}

function LinksPlaceholder({ label }: { label: string }) {
  return (
    <group>
      <Stucco args={[3.2, 2.6, 2.3]} position={[0, 1.3, 0]} color="#d5dee8" />
      {[-1.35, 1.35].map((x) => (
        <mesh key={x} position={[x, 2.85, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 0.55, 6]} />
          <meshStandardMaterial color="#9aa3ae" metalness={0.5} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 4.35, 0.05]} castShadow>
        <boxGeometry args={[4.7, 2.15, 0.14]} />
        <meshStandardMaterial color="#101820" roughness={0.45} />
      </mesh>
      <mesh position={[0, 4.35, 0.14]}>
        <boxGeometry args={[4.95, 2.4, 0.04]} />
        <meshBasicMaterial color="#3de9ff" toneMapped={false} />
      </mesh>
      <NeonSign text={label} color="#5af3ff" position={[0, 4.4, 0.2]} width={3.5} />
    </group>
  )
}

function PayphonePlaceholder({ label }: { label: string }) {
  return (
    <group scale={0.82}>
      <RoundedBox args={[0.72, 1.7, 0.52]} radius={0.05} smoothness={3} position={[0, 0.95, 0]} castShadow>
        <meshStandardMaterial color="#5a6570" metalness={0.62} roughness={0.28} />
      </RoundedBox>
      <mesh position={[0, 1.55, 0]} castShadow>
        <boxGeometry args={[0.82, 0.12, 0.6]} />
        <meshStandardMaterial color="#3e4750" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.15, 0.28]}>
        <planeGeometry args={[0.42, 0.62]} />
        <meshStandardMaterial color="#042028" emissive="#3de9ff" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.68, 0.28]}>
        <boxGeometry args={[0.1, 0.22, 0.05]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <NeonSign text={label} color="#7af6ff" position={[0, 1.78, 0.38]} width={0.92} />
    </group>
  )
}

const placeholderFor: Record<Destination['kind'], LandmarkId | null> = {
  house: 'sobre',
  office: 'trabalho',
  garage: 'stack',
  stand: 'blog',
  phone: 'contato',
  billboard: null,
}

function Placeholder({ kind, label }: { kind: Destination['kind']; label: string }) {
  if (kind === 'house') return <SobrePlaceholder label={label} />
  if (kind === 'office') return <TrabalhoPlaceholder label={label} />
  if (kind === 'garage') return <StackPlaceholder label={label} />
  if (kind === 'stand') return <BlogPlaceholder label={label} />
  if (kind === 'phone') return <PayphonePlaceholder label={label} />
  return <LinksPlaceholder label={label} />
}

export function DecoLandmark({ dest, label }: { dest: Destination; label: string }) {
  const slot = placeholderFor[dest.kind]
  const fallback = <Placeholder kind={dest.kind} label={label} />
  return (
    <group position={dest.position} rotation={[0, dest.rotation, 0]}>
      {slot ? <LandmarkSlotView id={slot} label={label} fallback={fallback} /> : fallback}
    </group>
  )
}

export function Palm({
  position,
  height = 9.6,
  lean = 0.05,
  bend = false,
}: {
  position: [number, number, number]
  height?: number
  lean?: number
  bend?: boolean
}) {
  void bend
  const { scene } = useGLTF(scenery.palmeira)
  const object = useMemo(() => {
    const clone = fitted(scene, height)
    tuneTripo(clone, 'palm')
    return clone
  }, [scene, height])
  return (
    <group position={position} rotation={[lean, position[0] * 0.2, lean * 0.35]}>
      <primitive object={object} />
    </group>
  )
}

const UMBRELLA_HEIGHT = 2.3

export function Umbrellas({ positions }: { positions: readonly [number, number, number][] }) {
  const { scene } = useGLTF(scenery.umbrella)
  const meshRef = useRef<InstancedMesh>(null)
  const { geometry, material, scale } = useMemo(() => {
    let source: Mesh | null = null
    scene.traverse((obj) => {
      const mesh = obj as Mesh
      if (mesh.isMesh) source = mesh
    })
    if (!source) throw new Error('umbrella mesh missing')
    source.geometry.computeBoundingBox()
    const box = source.geometry.boundingBox ?? new Box3()
    const height = Math.max(box.max.y - box.min.y, 0.001)
    const mat = (source.material as MeshStandardMaterial).clone()
    mat.metalness = 0
    mat.side = DoubleSide
    if (mat.map) mat.map.colorSpace = SRGBColorSpace
    mat.envMapIntensity = 0.5
    return { geometry: source.geometry, material: mat, scale: UMBRELLA_HEIGHT / height }
  }, [scene])

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const dummy = new Object3D()
    positions.forEach((position, index) => {
      dummy.position.set(position[0], position[1], position[2])
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(scale)
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [positions, scale])

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, positions.length]}
      castShadow
      receiveShadow
    />
  )
}

function SalvavidasPlaceholder() {
  const maps = useSurface('stucco')
  return (
    <group>
      {[-0.55, 0.55].map((x) =>
        [-0.4, 0.4].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 1.35, z]} castShadow>
            <cylinderGeometry args={[0.055, 0.075, 2.7, 6]} />
            <meshStandardMaterial color="#f0d7b8" />
          </mesh>
        )),
      )}
      <mesh position={[0, 2.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.1, 1.3]} />
        <meshStandardMaterial color="#f7efe4" />
      </mesh>
      <RoundedBox args={[1.4, 1.05, 1.1]} radius={0.05} smoothness={2} position={[0, 3.35, 0]} castShadow>
        <meshStandardMaterial color="#f3b183" {...maps} roughness={0.8} />
      </RoundedBox>
      <mesh position={[0, 3.35, 0.56]}>
        <planeGeometry args={[0.7, 0.45]} />
        <meshStandardMaterial color="#9fd8ea" emissive="#7fe7ff" emissiveIntensity={0.3} roughness={0.08} metalness={0.4} />
      </mesh>
      <mesh position={[0, 3.95, 0]} castShadow>
        <boxGeometry args={[1.75, 0.1, 1.4]} />
        <meshStandardMaterial color="#fff6ee" />
      </mesh>
    </group>
  )
}

/** Grass 005 is a 2 m tile. The patch sits on the sand and fades at the rim. */
const GRASS_TILE = 2
const GRASS_CENTER: [number, number, number] = [-8.2, 0.045, -15.6]
const GRASS_SIZE: [number, number] = [9, 7]

function grassFade(ao: { colorSpace: string }) {
  return (shader: { vertexShader: string; fragmentShader: string; uniforms: Record<string, { value: unknown }> }) => {
    shader.uniforms.uGrassAo = { value: ao }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGrassWorld;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vGrassWorld = worldPosition.xyz;
         vMapUv = vGrassWorld.xz / ${GRASS_TILE.toFixed(1)};`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vGrassWorld;
         uniform sampler2D uGrassAo;`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
         {
           float ao = texture2D(uGrassAo, vGrassWorld.xz / ${GRASS_TILE.toFixed(1)}).r;
           diffuseColor.rgb *= mix(1.0, ao, 0.45);
           vec2 halfSize = vec2(${(GRASS_SIZE[0] / 2).toFixed(2)}, ${(GRASS_SIZE[1] / 2).toFixed(2)});
           vec2 q = abs(vGrassWorld.xz - vec2(${GRASS_CENTER[0].toFixed(2)}, ${GRASS_CENTER[2].toFixed(2)})) / halfSize;
           float edge = smoothstep(1.0, 0.42, max(q.x, q.y));
           if (edge < 0.02) discard;
           diffuseColor.a *= edge;
         }`,
      )
  }
}

function GrassPatch() {
  const [diff, nor, rough, ao] = useTexture([
    '/textures/grass_diff.webp',
    '/textures/grass_nor.webp',
    '/textures/grass_rough.webp',
    '/textures/grass_ao.webp',
  ])
  useLayoutEffect(() => {
    for (const tex of [diff, nor, rough, ao]) {
      tex.wrapS = RepeatWrapping
      tex.wrapT = RepeatWrapping
    }
    diff.colorSpace = SRGBColorSpace
    nor.colorSpace = NoColorSpace
    rough.colorSpace = NoColorSpace
    ao.colorSpace = NoColorSpace
  }, [ao, diff, nor, rough])
  const compile = useMemo(() => grassFade(ao), [ao])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={GRASS_CENTER} receiveShadow>
      <planeGeometry args={GRASS_SIZE} />
      <meshStandardMaterial
        color="#ffffff"
        map={diff}
        normalMap={nor}
        roughnessMap={rough}
        roughness={1}
        metalness={0}
        transparent
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-2}
        onBeforeCompile={compile}
        customProgramCacheKey={() => 'grass-005'}
      />
    </mesh>
  )
}

export function Lifeguard() {
  return (
    <group>
      <GrassPatch />
      <group position={[-8.2, 0.03, -15.4]} rotation={[0, Math.PI / 2, 0]}>
        <LandmarkSlotView id="salvavidas" fallback={<SalvavidasPlaceholder />} />
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[1.29, 1.6, 1.71]} position={[0, 1.6, 0]} />
        </RigidBody>
      </group>
    </group>
  )
}
