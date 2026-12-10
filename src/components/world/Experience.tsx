import { useProgress } from '@react-three/drei'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  HueSaturation,
  N8AO,
  Vignette,
} from '@react-three/postprocessing'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  CanvasTexture,
  Matrix4,
  Plane,
  PMREMGenerator,
  Raycaster,
  ShaderMaterial,
  Vector2,
  Vector3,
  type Group,
} from 'three'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { SPAWN, type Locale } from './content'
import { STREET_Z1 } from './street'
import { input, sim } from './input'
import type { Quality } from './quality'
import Character from './Character'
import City from './City'

const CAM_OFFSET = new Vector3(0.15, 2.05, 5.6)
const SUN_POS = new Vector3(14, 18, -28)

function Sky() {
  const camera = useThree((state) => state.camera)
  const material = useMemo(
    () =>
      new ShaderMaterial({
        depthWrite: false,
        depthTest: false,
        uniforms: {
          sunPosition: { value: SUN_POS },
          viewMatrixInverse: { value: new Matrix4() },
          projectionMatrixInverse: { value: new Matrix4() },
        },
        vertexShader: `
          varying vec2 vNdc;
          void main() {
            vNdc = position.xy;
            gl_Position = vec4(position.xy, 0.999, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 sunPosition;
          uniform mat4 viewMatrixInverse;
          uniform mat4 projectionMatrixInverse;
          varying vec2 vNdc;
          void main() {
            vec4 viewH = projectionMatrixInverse * vec4(vNdc, 1.0, 1.0);
            vec3 worldDir = normalize(mat3(viewMatrixInverse) * normalize(viewH.xyz));
            float elev = worldDir.y;
            vec3 horizon = vec3(1.0, 0.74, 0.58);
            vec3 peach = vec3(0.98, 0.55, 0.58);
            vec3 lavender = vec3(0.72, 0.48, 0.82);
            vec3 top = vec3(0.42, 0.28, 0.68);
            vec3 col = mix(horizon, peach, smoothstep(-0.02, 0.22, elev));
            col = mix(col, lavender, smoothstep(0.08, 0.48, elev));
            col = mix(col, top, smoothstep(0.38, 0.9, elev));
            vec3 sunDir = normalize(sunPosition - viewMatrixInverse[3].xyz);
            float align = max(dot(worldDir, sunDir), 0.0);
            col += vec3(1.0, 0.62, 0.38) * pow(align, 6.0) * 0.5;
            col += vec3(1.15, 0.9, 0.7) * pow(align, 90.0);
            float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            col += (dither - 0.5) / 255.0;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [],
  )
  useFrame(() => {
    material.uniforms.viewMatrixInverse.value.copy(camera.matrixWorld)
    material.uniforms.projectionMatrixInverse.value.copy(camera.projectionMatrixInverse)
  })
  return (
    <mesh frustumCulled={false} renderOrder={-1} raycast={() => null}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

function sunTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return new CanvasTexture(canvas)
  const glow = ctx.createRadialGradient(128, 128, 8, 128, 128, 128)
  glow.addColorStop(0, 'rgba(255, 244, 220, 0.95)')
  glow.addColorStop(0.18, 'rgba(255, 160, 70, 0.55)')
  glow.addColorStop(0.45, 'rgba(255, 70, 120, 0.16)')
  glow.addColorStop(1, 'rgba(255, 70, 120, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 256, 256)
  return new CanvasTexture(canvas)
}

function Sun({ quality }: { quality: Quality }) {
  const map = useMemo(() => sunTexture(), [])
  const glow = quality === 'high' ? 11 : 7
  return (
    <group position={SUN_POS}>
      <mesh raycast={() => null}>
        <sphereGeometry args={[2.4, 24, 16]} />
        <meshBasicMaterial color="#fff1d2" toneMapped={false} />
      </mesh>
      <sprite scale={[glow, glow, 1]} raycast={() => null}>
        <spriteMaterial map={map} transparent depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  )
}

function StudioEnv() {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const hdr = useLoader(HDRLoader, '/textures/sunset.hdr')
  useLayoutEffect(() => {
    const pmrem = new PMREMGenerator(gl)
    const env = pmrem.fromEquirectangular(hdr).texture
    scene.environment = env
    scene.environmentIntensity = 0.9
    return () => {
      env.dispose()
      pmrem.dispose()
      if (scene.environment === env) scene.environment = null
    }
  }, [gl, hdr, scene])
  return null
}

function FollowCamera() {
  const camera = useThree((state) => state.camera)
  const look = useMemo(() => new Vector3(), [])
  useLayoutEffect(() => {
    camera.position.set(SPAWN.x + CAM_OFFSET.x, CAM_OFFSET.y, SPAWN.z + CAM_OFFSET.z)
    camera.lookAt(SPAWN.x, 0.85, SPAWN.z - 6.5)
  }, [camera])
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-3.2 * dt)
    camera.position.x += (sim.x + CAM_OFFSET.x - camera.position.x) * k
    camera.position.y += (CAM_OFFSET.y - camera.position.y) * k
    camera.position.z += (sim.z + CAM_OFFSET.z - camera.position.z) * k
    look.set(sim.x, 0.8, sim.z - 6.8)
    camera.lookAt(look)
  })
  return null
}

function ClickToMove() {
  const camera = useThree((state) => state.camera)
  const gl = useThree((state) => state.gl)
  const target = useRef<Group>(null)
  useEffect(() => {
    const raycaster = new Raycaster()
    const ndc = new Vector2()
    const plane = new Plane(new Vector3(0, 1, 0), 0)
    const hit = new Vector3()
    const element = gl.domElement
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return
      const rect = element.getBoundingClientRect()
      ndc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      ndc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(ndc, camera)
      const point = raycaster.ray.intersectPlane(plane, hit)
      if (!point) return
      if (Math.hypot(point.x - sim.x, point.z - sim.z) > 64) return
      if (point.z < -20 || point.z > STREET_Z1 + 2 || Math.abs(point.x) > 24) return
      input.target = point.clone()
    }
    element.addEventListener('pointerdown', onDown)
    return () => element.removeEventListener('pointerdown', onDown)
  }, [camera, gl])

  useFrame(({ clock }) => {
    const marker = target.current
    if (!marker) return
    const point = input.target
    marker.visible = point !== null
    if (!point) return
    marker.position.set(point.x, 0.06, point.z)
    marker.rotation.z = clock.elapsedTime * 1.4
  })

  return (
    <group ref={target} visible={false}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[0.28, 0.46, 24]} />
        <meshBasicMaterial color="#ff2d95" toneMapped={false} transparent opacity={0.95} />
      </mesh>
    </group>
  )
}

export function LoadProgress({ onProgress }: { onProgress: (value: number) => void }) {
  const { progress, active } = useProgress()
  useEffect(() => {
    onProgress(active ? progress : Math.max(progress, 8))
  }, [active, progress, onProgress])
  return null
}

export default function Experience({
  locale,
  onReady,
  quality,
}: {
  locale: Locale
  onReady: () => void
  quality: Quality
}) {
  const shadowMap = quality === 'high' ? 2048 : 1024
  return (
    <>
      <color attach="background" args={['#2a0820']} />
      <fog attach="fog" args={['#f6cbb8', 48, 110]} />
      <Sky />
      <Sun quality={quality} />
      <StudioEnv />
      <FollowCamera />
      <hemisphereLight args={['#ffd0b0', '#c4896a', 0.55]} />
      <ambientLight intensity={0.22} />
      <directionalLight
        position={[-4, 16, -18]}
        intensity={2.4}
        color="#ffd2a4"
        castShadow
        shadow-mapSize={[shadowMap, shadowMap]}
        shadow-camera-near={1}
        shadow-camera-far={120}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-bias={-0.00035}
        shadow-normalBias={0.04}
      />
      <Physics gravity={[0, -12, 0]}>
        <City locale={locale} quality={quality} />
        <Character onReady={onReady} />
      </Physics>
      <ClickToMove />
      <EffectComposer multisampling={0} enableNormalPass={quality === 'high'}>
        {quality === 'high' && (
          <N8AO halfRes quality="medium" aoRadius={0.45} intensity={1.1} distanceFalloff={0.85} color="#3a241c" />
        )}
        <Bloom
          intensity={quality === 'high' ? 0.62 : 0.4}
          luminanceThreshold={0.78}
          mipmapBlur
          luminanceSmoothing={0.2}
        />
        <HueSaturation hue={0.015} saturation={0.28} />
        <Vignette eskil={false} offset={0.18} darkness={0.68} />
        {quality === 'high' && (
          <ChromaticAberration offset={[0.0007, 0.0011]} radialModulation modulationOffset={0.35} />
        )}
      </EffectComposer>
    </>
  )
}
