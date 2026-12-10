import { useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

export function makeLabelTexture(text: string, color: string): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (!ctx) return new CanvasTexture(canvas)
  ctx.clearRect(0, 0, 512, 128)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '800 84px Impact, "Arial Black", sans-serif'
  ctx.shadowColor = color
  ctx.shadowBlur = 26
  ctx.fillStyle = color
  ctx.fillText(text, 256, 66)
  ctx.shadowBlur = 8
  ctx.fillStyle = '#fff8'
  ctx.fillText(text, 256, 66)
  ctx.shadowBlur = 0
  ctx.fillStyle = color
  ctx.fillText(text, 256, 66)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

export function NeonLabel({
  text,
  color,
  position,
}: {
  text: string
  color: string
  position: [number, number, number]
}) {
  const map = useMemo(() => makeLabelTexture(text, color), [text, color])
  const width = Math.max(2.5, text.length * 0.44)
  return (
    <sprite position={position} scale={[width, 0.7, 1]} raycast={() => null}>
      <spriteMaterial map={map} transparent depthWrite={false} toneMapped={false} />
    </sprite>
  )
}

/** Flat neon word for a facade or a blank GLB sign panel. Sits in landmark-local meters. */
export function NeonSign({
  text,
  color,
  position,
  rotation = [0, 0, 0],
  width = 2.4,
}: {
  text: string
  color: string
  position: [number, number, number]
  rotation?: [number, number, number]
  width?: number
}) {
  const map = useMemo(() => makeLabelTexture(text, color), [text, color])
  const height = width * 0.28
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.015]} raycast={() => null}>
        <planeGeometry args={[width * 1.08, height * 1.45]} />
        <meshBasicMaterial color={color} transparent opacity={0.34} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh raycast={() => null}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={map} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  )
}
