import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { DANCER_MODEL } from './dancerAssets'

const Dancer = lazy(() => import('./Dancer'))

async function assetReady(url: string): Promise<boolean> {
  try {
    const head = await fetch(url, { method: 'HEAD' })
    if (head.status === 405 || head.status === 501) {
      const get = await fetch(url, { method: 'GET' })
      return fileResponse(get)
    }
    return fileResponse(head)
  } catch {
    return false
  }
}

function fileResponse(res: Response): boolean {
  if (!res.ok) return false
  const type = res.headers.get('content-type') ?? ''
  return !type.includes('text/html')
}

class DancerBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

/** Mounts the dancer only when the GLB is actually on disk. A missing file leaves the street unchanged. */
export default function DancerGate() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let cancel = false
    assetReady(DANCER_MODEL).then((model) => {
      if (!cancel && model) setReady(true)
    })
    return () => {
      cancel = true
    }
  }, [])
  if (!ready) return null
  return (
    <DancerBoundary>
      <Suspense fallback={null}>
        <Dancer />
      </Suspense>
    </DancerBoundary>
  )
}
