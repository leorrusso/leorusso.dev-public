import { MeshReflectorMaterial, useGLTF, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { useLayoutEffect, useMemo } from 'react'
import { Box3, Color, Mesh, NoColorSpace, Object3D, RepeatWrapping, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three'
import { destinations, type Locale } from './content'
import { DecoLandmark, Lifeguard, Palm, Umbrellas } from './Deco'
import DancerGate from './DancerGate'
import { LandmarkSlotView } from './LandmarkSlot'
import type { LandmarkId } from './landmarks'
import type { Quality } from './quality'
import { scenery } from './scenery'
import { tuneTripo } from './materials'
import {
  CURB_X,
  DASH_Z,
  ROAD_WIDTH,
  SIDEWALK_CENTER_X,
  SIDEWALK_OUTER,
  SIDEWALK_WIDTH,
  STREET_CENTER_Z,
  STREET_LENGTH,
  STREET_Z0,
  STREET_Z1,
} from './street'
import { tile, useSurface } from './surfaces'
import { enterZone, exitZone } from './zones'

/** Sand plane is rotated −90° on X, so local +Y becomes world −Z. */
const SAND_CENTER_Z = -18
const SAND_DEPTH = 8
const SHORE_Z = SAND_CENTER_Z - SAND_DEPTH / 2
const SUN_POS = new Vector3(14, 18, -28)
/** One Grab3D tile is 1.6 m, which is four 40 cm pavers. */
const PAVER_TILE = 1.6
const UMBRELLA_POSITIONS: [number, number, number][] = [
  [-5.2, 0, -15.2],
  [6.4, 0, -15.6],
  [8.2, 0, -14.4],
]

function pavePavers(ao: { colorSpace: string }) {
  return (shader: { vertexShader: string; fragmentShader: string; uniforms: Record<string, { value: unknown }> }) => {
    shader.uniforms.uPaversAo = { value: ao }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPaveWorld;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vPaveWorld = worldPosition.xyz;
         vMapUv = vPaveWorld.xz / ${PAVER_TILE.toFixed(1)};`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vPaveWorld;
         uniform sampler2D uPaversAo;
         float paveHash(vec2 p) {
           return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
         }`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
         {
           float ao = texture2D(uPaversAo, vPaveWorld.xz / ${PAVER_TILE.toFixed(1)}).r;
           diffuseColor.rgb *= mix(1.0, ao, 0.55);
           vec2 cell = floor(vPaveWorld.xz / 0.4);
           diffuseColor.rgb *= mix(0.96, 1.04, paveHash(cell));
         }`,
      )
  }
}

function fit(source: Object3D, height: number, preset: 'car' | 'building' = 'car') {
  const clone = source.clone(true)
  clone.traverse((obj) => {
    const mesh = obj as Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true
  })
  tuneTripo(clone, preset)
  clone.updateMatrixWorld(true)
  const size = new Box3().setFromObject(clone).getSize(new Vector3())
  clone.scale.multiplyScalar(height / Math.max(size.y, 0.001))
  clone.updateMatrixWorld(true)
  const fitted = new Box3().setFromObject(clone)
  clone.position.x -= (fitted.min.x + fitted.max.x) / 2
  clone.position.z -= (fitted.min.z + fitted.max.z) / 2
  clone.position.y -= fitted.min.y
  return clone
}

function Car({
  url,
  position,
  rotation,
  height = 1.45,
}: {
  url: string
  position: [number, number, number]
  rotation: number
  height?: number
}) {
  const { scene } = useGLTF(url)
  const object = useMemo(() => fit(scene, height), [scene, height])
  const size = useMemo(() => {
    object.updateMatrixWorld(true)
    return new Box3().setFromObject(object).getSize(new Vector3())
  }, [object])
  return (
    <RigidBody type="fixed" colliders={false} position={position} rotation={[0, rotation, 0]}>
      <CuboidCollider
        args={[(size.x / 2) * 0.95, size.y / 2, (size.z / 2) * 0.95]}
        position={[0, size.y / 2, 0]}
      />
      <primitive object={object} />
    </RigidBody>
  )
}

function Water({ quality }: { quality: Quality }) {
  const normalMap = useTexture('/textures/water_nor.webp')
  const material = useMemo(() => {
    normalMap.wrapS = RepeatWrapping
    normalMap.wrapT = RepeatWrapping
    normalMap.colorSpace = NoColorSpace
    return new ShaderMaterial({
      fog: true,
      uniforms: {
        uTime: { value: 0 },
        uNormalMap: { value: normalMap },
        uShallow: { value: new Color('#7eefe4') },
        uDeep: { value: new Color('#1a62d0') },
        uFoam: { value: new Color('#f7fbff') },
        uHorizon: { value: new Color('#ffb894') },
        uPeach: { value: new Color('#fa8c94') },
        uSun: { value: SUN_POS.clone() },
        uShore: { value: SHORE_Z },
        fogColor: { value: new Color('#f6cbb8') },
        fogNear: { value: 48 },
        fogFar: { value: 110 },
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorld;
        #include <fog_pars_vertex>
        void main() {
          vec3 pos = position;
          float wave = sin(pos.x * 0.32 + uTime * 0.75) * 0.11 + cos(pos.y * 0.4 + uTime * 0.5) * 0.07;
          float crest = max(wave, 0.0);
          float trough = min(wave, 0.0);
          // Local +Z is world +Y. Crests rise a little; troughs drop so the mesh stays under the sand.
          pos.z += trough + crest * 0.2;
          vec4 world = modelMatrix * vec4(pos, 1.0);
          vWorld = world.xyz;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform sampler2D uNormalMap;
        uniform vec3 uShallow;
        uniform vec3 uDeep;
        uniform vec3 uFoam;
        uniform vec3 uHorizon;
        uniform vec3 uPeach;
        uniform vec3 uSun;
        uniform float uShore;
        varying vec3 vWorld;
        #include <fog_pars_fragment>
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        void main() {
          float offshore = max(uShore - vWorld.z, 0.0);
          vec2 wuv = vWorld.xz * 1.35;
          vec3 normalA = texture2D(uNormalMap, wuv + vec2(uTime * 0.06, uTime * 0.025)).xyz * 2.0 - 1.0;
          vec3 normalB = texture2D(uNormalMap, wuv * 1.8 + vec2(-uTime * 0.045, uTime * 0.07)).xyz * 2.0 - 1.0;
          vec3 tn = normalize(normalA + normalB);
          vec3 normal = normalize(vec3(tn.x * 1.35, tn.z, -tn.y * 1.35));
          vec3 viewDir = normalize(cameraPosition - vWorld);
          float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 5.0);
          float depthT = smoothstep(1.2, 7.0, offshore);
          vec3 color = mix(uShallow, uDeep, depthT);
          vec3 sky = mix(uHorizon, uPeach, 0.55);
          color = mix(color, sky, fresnel * 0.22);
          vec3 sunDir = normalize(uSun - cameraPosition);
          float spec = pow(max(dot(reflect(-viewDir, normal), sunDir), 0.0), 220.0);
          color += vec3(1.0, 0.96, 0.86) * spec * 1.45;
          float band = smoothstep(0.0, 0.45, offshore) * (1.0 - smoothstep(1.15, 2.4, offshore));
          float noiseA = vnoise(vWorld.xz * vec2(1.6, 2.6) + vec2(uTime * 0.07, -uTime * 0.04));
          float noiseB = vnoise(vWorld.xz * vec2(3.3, 4.1) - vec2(uTime * 0.11, uTime * 0.03));
          float foam = smoothstep(0.48, 0.74, noiseA * 0.62 + noiseB * 0.38 + band * 0.28) * smoothstep(0.12, 0.5, band);
          color = mix(color, uFoam, foam * 0.82);
          gl_FragColor = vec4(color, 1.0);
          #include <fog_fragment>
        }
      `,
    })
  }, [normalMap])
  useLayoutEffect(() => {
    normalMap.wrapS = RepeatWrapping
    normalMap.wrapT = RepeatWrapping
    normalMap.colorSpace = NoColorSpace
    material.uniforms.uNormalMap.value = normalMap
  }, [material, normalMap])
  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt
  })
  const seg = quality === 'high' ? 80 : 32
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -38]}>
      <planeGeometry args={[120, 44, seg, quality === 'high' ? 48 : 16]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

/** Sidewalk lip is 0.18 m above the ground collider. A 28° ramp stays under the 60° climb limit. */
const CURB_TOP = 0.18
const CURB_ANGLE = (28 * Math.PI) / 180
/** Extra rise buried in the ground so the blunt end of the ramp is not a climbable face. */
const CURB_BURY = 0.15
const RAMP_THICK = 0.04

function CurbRamp({
  edge,
  out,
  length,
}: {
  /** Point on the lip, at the sidewalk top. */
  edge: [number, number, number]
  /** Horizontal unit vector pointing downhill, away from the sidewalk. */
  out: [number, number, number]
  length: number
}) {
  const rise = CURB_TOP + CURB_BURY
  const run = rise / Math.tan(CURB_ANGLE)
  const slope = rise / Math.sin(CURB_ANGLE)
  const halfThick = RAMP_THICK / 2
  const sin = Math.sin(CURB_ANGLE)
  const cos = Math.cos(CURB_ANGLE)
  const mid: [number, number, number] = [
    edge[0] + out[0] * (run / 2),
    edge[1] - rise / 2,
    edge[2] + out[2] * (run / 2),
  ]
  const normal: [number, number, number] = [out[0] * sin, cos, out[2] * sin]
  const position: [number, number, number] = [
    mid[0] - normal[0] * halfThick,
    mid[1] - normal[1] * halfThick,
    mid[2] - normal[2] * halfThick,
  ]
  const alongX = Math.abs(out[0]) > 0.5
  const rotation: [number, number, number] = alongX
    ? [0, 0, out[0] > 0 ? -CURB_ANGLE : CURB_ANGLE]
    : [out[2] > 0 ? CURB_ANGLE : -CURB_ANGLE, 0, 0]
  const args: [number, number, number] = alongX
    ? [slope / 2, halfThick, length / 2]
    : [length / 2, halfThick, slope / 2]
  return (
    <RigidBody type="fixed" colliders={false} position={position} rotation={rotation}>
      <CuboidCollider args={args} />
    </RigidBody>
  )
}

function Facade({
  id,
  position,
  rotation,
  size,
}: {
  id: LandmarkId
  position: [number, number, number]
  rotation: number
  size: [number, number, number]
}) {
  const [w, h, d] = size
  const [x, , z] = position
  return (
    <group>
      <group position={position} rotation={[0, rotation, 0]}>
        <LandmarkSlotView id={id} fallback={null} />
      </group>
      <RigidBody type="fixed" colliders={false} position={[x, h / 2, z]} rotation={[0, rotation, 0]}>
        <CuboidCollider args={[(w / 2) * 0.9, h / 2, (d / 2) * 0.9]} />
      </RigidBody>
    </group>
  )
}

/** Street face sits 0.2 m inside the outer sidewalk edge. */
const FACADE_FRONT = SIDEWALK_OUTER - 0.2

function StreetBuilding({
  url,
  frontX,
  z,
  rotation,
  height,
}: {
  url: string
  frontX: number
  z: number
  rotation: number
  height: number
}) {
  const { scene } = useGLTF(url)
  const object = useMemo(() => fit(scene, height, 'building'), [scene, height])
  const size = useMemo(() => {
    object.updateMatrixWorld(true)
    return new Box3().setFromObject(object).getSize(new Vector3())
  }, [object])
  const x = frontX - Math.sign(rotation) * (size.z / 2)
  return (
    <group>
      <group position={[x, 0.18, z]} rotation={[0, rotation, 0]}>
        <primitive object={object} />
      </group>
      <RigidBody type="fixed" colliders={false} position={[x, height / 2, z]} rotation={[0, rotation, 0]}>
        <CuboidCollider args={[(size.x / 2) * 0.9, height / 2, (size.z / 2) * 0.9]} />
      </RigidBody>
    </group>
  )
}

/** Decorative copies on the new block. Same models and facing, no door and no label. */
const FACADES: {
  id: LandmarkId
  position: [number, number, number]
  rotation: number
  size: [number, number, number]
}[] = [
  { id: 'trabalho', position: [-11.825, 0.18, 25.5], rotation: Math.PI / 2, size: [5.96, 7.6, 6.45] },
  { id: 'stack', position: [10.31, 0.18, 16], rotation: -Math.PI / 2, size: [4.6, 4.06, 3.42] },
  { id: 'sobre', position: [10.52, 0.18, 23.5], rotation: -Math.PI / 2, size: [3.93, 4.7, 3.84] },
  { id: 'stack', position: [10.31, 0.18, 33.5], rotation: -Math.PI / 2, size: [4.6, 4.06, 3.42] },
]

function Zone({
  id,
  position,
  rotation,
  args,
}: {
  id: string
  position: [number, number, number]
  rotation: number
  args: [number, number, number]
}) {
  return (
    <RigidBody type="fixed" colliders={false} position={position} rotation={[0, rotation, 0]}>
      <CuboidCollider
        args={args}
        sensor
        onIntersectionEnter={({ other }) => {
          if (other.rigidBodyObject?.name === 'leo' || other.rigidBody?.bodyType() === 2) enterZone(id)
        }}
        onIntersectionExit={({ other }) => {
          if (other.rigidBodyObject?.name === 'leo' || other.rigidBody?.bodyType() === 2) exitZone(id)
        }}
      />
    </RigidBody>
  )
}

export default function City({ locale, quality }: { locale: Locale; quality: Quality }) {
  const sand = useSurface('sand')
  const paving = useSurface('paving')
  const asphalt = useSurface('asphalt')
  const [paverDiff, paverNor, paverRough, paverAo] = useTexture([
    '/textures/pavers_diff.webp',
    '/textures/pavers_nor.webp',
    '/textures/pavers_rough.webp',
    '/textures/pavers_ao.webp',
  ])
  useLayoutEffect(() => {
    for (const tex of [paverDiff, paverNor, paverRough, paverAo]) {
      tex.wrapS = RepeatWrapping
      tex.wrapT = RepeatWrapping
    }
    paverDiff.colorSpace = SRGBColorSpace
    paverNor.colorSpace = NoColorSpace
    paverRough.colorSpace = NoColorSpace
    paverAo.colorSpace = NoColorSpace
  }, [paverAo, paverDiff, paverNor, paverRough])
  const paverTop = useMemo(() => ({
    map: tile(paverDiff, 1, 1),
    normalMap: tile(paverNor, 1, 1),
    roughnessMap: tile(paverRough, 1, 1),
  }), [paverDiff, paverNor, paverRough])
  const compilePavers = useMemo(() => pavePavers(paverAo), [paverAo])
  const sandMaps = useMemo(() => ({
    map: tile(sand.map, 19.2, 3.2),
    normalMap: tile(sand.normalMap, 19.2, 3.2),
    roughnessMap: tile(sand.roughnessMap, 19.2, 3.2),
  }), [sand])
  const walkCurb = useMemo(() => ({
    map: tile(paving.map, STREET_LENGTH, 0.15),
    normalMap: tile(paving.normalMap, STREET_LENGTH, 0.15),
    roughnessMap: tile(paving.roughnessMap, STREET_LENGTH, 0.15),
  }), [paving])
  const walkEnd = useMemo(() => ({
    map: tile(paving.map, SIDEWALK_WIDTH, 0.15),
    normalMap: tile(paving.normalMap, SIDEWALK_WIDTH, 0.15),
    roughnessMap: tile(paving.roughnessMap, SIDEWALK_WIDTH, 0.15),
  }), [paving])
  const roadMaps = useMemo(() => ({
    map: tile(asphalt.map, 4, 20),
    normalMap: tile(asphalt.normalMap, 4, 20),
    roughnessMap: tile(asphalt.roughnessMap, 4, 20),
  }), [asphalt])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, STREET_CENTER_Z]} receiveShadow>
        <planeGeometry args={[90, STREET_LENGTH + 28]} />
        <meshStandardMaterial color="#2a2030" roughness={0.95} />
      </mesh>
      <Water quality={quality} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, SAND_CENTER_Z]} receiveShadow>
        <planeGeometry args={[48, SAND_DEPTH]} />
        <meshStandardMaterial color="#ffe3d6" {...sandMaps} roughness={0.92} />
      </mesh>
      {[-1, 1].map((side) => {
        const x = side * SIDEWALK_CENTER_X
        return (
          <group key={side}>
            <mesh position={[x, 0.105, STREET_CENTER_Z]} castShadow receiveShadow>
              <boxGeometry args={[SIDEWALK_WIDTH, 0.15, STREET_LENGTH]} />
              {[walkCurb, walkCurb, paverTop, paverTop, walkEnd, walkEnd].map((maps, face) => {
                const streetFace = side < 0 ? 0 : 1
                return (
                  <meshStandardMaterial
                    key={face}
                    attach={`material-${face}`}
                    color={face === streetFace ? '#f4efe6' : '#ffffff'}
                    {...(face === 2 || face === 3 ? paverTop : maps)}
                    roughness={0.92}
                    onBeforeCompile={face === 2 ? compilePavers : undefined}
                    customProgramCacheKey={face === 2 ? () => 'pavers-40' : undefined}
                  />
                )
              })}
            </mesh>
            <mesh
              position={[side * (CURB_X + 0.07), 0.193, STREET_CENTER_Z]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.14, 0.026, STREET_LENGTH]} />
              <meshStandardMaterial color="#f7f3ea" roughness={0.84} />
            </mesh>
            <RigidBody type="fixed" colliders={false} position={[x, 0.105, STREET_CENTER_Z]}>
              <CuboidCollider args={[SIDEWALK_WIDTH / 2, 0.075, STREET_LENGTH / 2]} />
            </RigidBody>
            <CurbRamp
              edge={[side * CURB_X, CURB_TOP, STREET_CENTER_Z]}
              out={[side * -1, 0, 0]}
              length={STREET_LENGTH}
            />
            <CurbRamp
              edge={[side * SIDEWALK_OUTER, CURB_TOP, STREET_CENTER_Z]}
              out={[side, 0, 0]}
              length={STREET_LENGTH}
            />
            <CurbRamp edge={[x, CURB_TOP, STREET_Z1]} out={[0, 0, 1]} length={SIDEWALK_WIDTH} />
            <CurbRamp edge={[x, CURB_TOP, STREET_Z0]} out={[0, 0, -1]} length={SIDEWALK_WIDTH} />
          </group>
        )
      })}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, STREET_CENTER_Z]} receiveShadow>
        <planeGeometry args={[ROAD_WIDTH, STREET_LENGTH]} />
        {quality === 'high' ? (
          <MeshReflectorMaterial
            resolution={768}
            blur={[90, 24]}
            mixBlur={0.35}
            mixStrength={2.1}
            mirror={0.72}
            roughness={0.18}
            metalness={0.62}
            color="#3a342c"
            map={roadMaps.map}
            normalMap={roadMaps.normalMap}
            roughnessMap={roadMaps.roughnessMap}
          />
        ) : (
          <meshStandardMaterial color="#3a342c" {...roadMaps} roughness={0.32} metalness={0.55} />
        )}
      </mesh>
      {[-1.6, 1.6].map((x) => (
        <mesh key={x} position={[x, 0.045, STREET_CENTER_Z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.07, STREET_LENGTH - 4]} />
          <meshBasicMaterial color="#f4f1ea" />
        </mesh>
      ))}
      {DASH_Z.map((z) => (
        <mesh key={z} position={[0, 0.05, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.1, 0.48]} />
          <meshBasicMaterial color="#f7f4ee" />
        </mesh>
      ))}
      {[
        [-0.85, 1.6, 2.4, '#ff4ad8'],
        [0.9, -0.4, 2.8, '#3de9ff'],
        [-0.35, -2.2, 2.1, '#ff4ad8'],
      ].map(([x, z, len, color]) => (
        <mesh key={`${x}${z}`} position={[Number(x), 0.06, Number(z)]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.22, Number(len), 1]}>
          <circleGeometry args={[0.7, 16]} />
          <meshBasicMaterial color={color as string} transparent opacity={0.28} toneMapped={false} depthWrite={false} />
        </mesh>
      ))}

      <mesh position={[0, 0.16, -13.6]} receiveShadow castShadow>
        <boxGeometry args={[48, 0.28, 0.35]} />
        <meshStandardMaterial color="#f0d7b0" roughness={0.8} />
      </mesh>

      <RigidBody type="fixed" colliders={false} position={[0, -0.4, 8.5]} friction={1}>
        <CuboidCollider args={[28, 0.4, 31.5]} />
      </RigidBody>
      {[
        [0, 1, -13.6, 24, 1, 0.3],
        [0, 1, STREET_Z1 + 1, 18, 1, 0.3],
        [-18, 1, 11.7, 0.4, 1, 27.3],
        [18, 1, 11.7, 0.4, 1, 27.3],
      ].map((wall) => (
        <RigidBody key={wall.join(',')} type="fixed" colliders={false} position={[wall[0], wall[1], wall[2]]}>
          <CuboidCollider args={[wall[3], wall[4], wall[5]]} />
        </RigidBody>
      ))}

      {destinations.map((dest) => {
        const [w, h, d] = dest.size
        const [x, , z] = dest.position
        return (
          <group key={dest.id}>
            <DecoLandmark dest={dest} label={dest.label[locale]} />
            <RigidBody type="fixed" colliders={false} position={[x, h / 2, z]} rotation={[0, dest.rotation, 0]}>
              <CuboidCollider args={[w / 2 * 0.9, h / 2, d / 2 * 0.9]} />
            </RigidBody>
            <Zone
              id={dest.id}
              position={[x, 1, z]}
              rotation={dest.rotation}
              args={[w / 2 + 1.05, 1.1, d / 2 + 1.05]}
            />
          </group>
        )
      })}

      {FACADES.map((facade) => (
        <Facade key={`${facade.id}-${facade.position[0]}-${facade.position[2]}`} {...facade} />
      ))}
      <StreetBuilding url={scenery.hotel} frontX={-FACADE_FRONT} z={16} rotation={Math.PI / 2} height={6} />
      <StreetBuilding url={scenery.residencial} frontX={-FACADE_FRONT} z={33.5} rotation={Math.PI / 2} height={5.6} />

      <Palm position={[-15, 0, 6.2]} height={9.6} lean={0.04} />
      <Palm position={[-15.2, 0, -1.5]} height={10.6} />
      <Palm position={[-14.4, 0, -11]} height={9.4} />
      <Palm position={[15, 0, 5.4]} height={10.2} lean={-0.04} />
      <Palm position={[15.2, 0, -2.2]} height={9.2} />
      <Palm position={[14, 0, -13.2]} height={9.6} />
      {[14, 21, 28, 35].map((z, i) => (
        <group key={z}>
          <Palm position={[-15, 0, z]} height={i % 2 ? 10.4 : 9.6} lean={0.03} />
          <Palm position={[15, 0, z]} height={i % 2 ? 9.4 : 10.2} lean={-0.03} />
        </group>
      ))}

      <Umbrellas positions={UMBRELLA_POSITIONS} />
      <Lifeguard />

      <Car url={scenery.carro} position={[-2.6, 0, 3.4]} rotation={Math.PI / 2} />
      <Car url={scenery.carro} position={[2.6, 0, -2.2]} rotation={-Math.PI / 2} />
      <Car url={scenery.carroSuv} position={[-2.6, 0, -6]} rotation={Math.PI / 2} height={1.6} />
      <Car url={scenery.carro911} position={[2.6, 0, 18]} rotation={-Math.PI / 2} height={1.35} />
      <Car url={scenery.carroSuv} position={[-2.6, 0, 24]} rotation={Math.PI / 2} height={1.6} />
      <Car url={scenery.carro} position={[2.6, 0, 31]} rotation={-Math.PI / 2} />
      <DancerGate />
    </group>
  )
}
