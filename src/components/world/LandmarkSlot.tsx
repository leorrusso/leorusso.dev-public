import { useGLTF } from '@react-three/drei'
import { Component, Suspense, use, useMemo, type ReactNode } from 'react'
import { type Object3D } from 'three'
import { NeonSign } from './labels'
import { landmarkLoader, landmarkSlots, type LandmarkId, type LandmarkSlot as Slot } from './landmarks'
import { tuneTripo } from './materials'

function prepare(source: Object3D): Object3D {
  const clone = source.clone(true)
  tuneTripo(clone, 'building')
  return clone
}

function GlbMesh({ slot, label, url }: { slot: Slot; label?: string; url: string }) {
  const { scene } = useGLTF(url)
  const object = useMemo(() => prepare(scene), [scene])
  return (
    <group>
      <group position={slot.offset} rotation={slot.rotation} scale={slot.scale}>
        <primitive object={object} />
      </group>
      {label
        ? slot.signs.map((sign) => (
            <NeonSign
              key={`${sign.position.join(',')}-${sign.width}`}
              text={label}
              color={sign.color}
              position={sign.position}
              rotation={sign.rotation}
              width={sign.width}
            />
          ))
        : null}
    </group>
  )
}

class SlotBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return this.props.fallback
    return this.props.children
  }
}

/**
 * Renders `public/models/landmarks/<id>.glb` when the file is there.
 * Otherwise (and while the check is in flight, and if the file is broken)
 * it renders the placeholder passed as `fallback`.
 */
function LoadedLandmark({
  slot,
  label,
  load,
}: {
  slot: Slot
  label?: string
  load: () => Promise<string>
}) {
  const promise = useMemo(() => load(), [load])
  const url = use(promise)
  return <GlbMesh slot={slot} label={label} url={url} />
}

export function LandmarkSlotView({
  id,
  label,
  fallback,
}: {
  id: LandmarkId
  label?: string
  fallback: ReactNode
}) {
  const slot = landmarkSlots[id]
  const load = landmarkLoader(id)
  if (!load) return fallback
  return (
    <SlotBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedLandmark slot={slot} label={label} load={load} />
      </Suspense>
    </SlotBoundary>
  )
}
