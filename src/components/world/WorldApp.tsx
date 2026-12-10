import { Canvas } from '@react-three/fiber'
import { Component, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { AgXToneMapping, SRGBColorSpace } from 'three'
import {
  SPAWN,
  copy,
  destinations,
  homeHref,
  worldPageHref,
  type Locale,
} from './content'
import Experience, { LoadProgress } from './Experience'
import { input } from './input'
import { getDancerState, subscribeDancer, toggleDancer } from './dancerState'
import { detectQuality, type Quality } from './quality'
import { landmarkSlots } from './landmarks'
import { useSeagulls } from './seagulls'
import { preloadScenery } from './scenery'
import { subscribeZone } from './zones'
import { useGLTF } from '@react-three/drei'

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function Fallback({ locale, detail }: { locale: Locale; detail?: string }) {
  const t = copy[locale]
  return (
    <div className="world-fallback">
      <p className="boot-kicker">{t.bootKicker}</p>
      <h1>{t.fallbackTitle}</h1>
      <p>{t.fallbackBody}</p>
      {detail ? <p className="world-error">{detail}</p> : null}
      <ul>
        {destinations.map((dest) => (
          <li key={dest.id}>
            <a href={dest.href(locale)}>{dest.label[locale]}</a>
          </li>
        ))}
      </ul>
      <a className="back-link" href={homeHref(locale)}>
        {t.back}
      </a>
    </div>
  )
}

class Boundary extends Component<
  { children: ReactNode; fallback: (message: string) => ReactNode },
  { message: string | null }
> {
  state = { message: null as string | null }

  static getDerivedStateFromError(error: Error) {
    return { message: error.message || 'WebGL failed' }
  }

  render() {
    if (this.state.message) return this.props.fallback(this.state.message)
    return this.props.children
  }
}

function useKeyboard() {
  useEffect(() => {
    const map: Record<string, 'f' | 'b' | 'l' | 'r'> = {
      KeyW: 'f',
      ArrowUp: 'f',
      KeyS: 'b',
      ArrowDown: 'b',
      KeyA: 'l',
      ArrowLeft: 'l',
      KeyD: 'r',
      ArrowRight: 'r',
    }
    const set = (code: string, value: number) => {
      const axis = map[code]
      if (!axis) return false
      input.keyboard[axis] = value
      if (value === 1) input.target = null
      return true
    }
    const down = (event: KeyboardEvent) => {
      if (set(event.code, 1)) event.preventDefault()
    }
    const up = (event: KeyboardEvent) => {
      if (set(event.code, 0)) event.preventDefault()
    }
    const blur = () => {
      input.keyboard.f = 0
      input.keyboard.b = 0
      input.keyboard.l = 0
      input.keyboard.r = 0
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      blur()
    }
  }, [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.code !== 'KeyE' && event.code !== 'KeyF') return
      if (!getDancerState().near) return
      event.preventDefault()
      toggleDancer()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

function padHandlers(name: 'f' | 'b' | 'l' | 'r') {
  const release = () => {
    input.pad[name] = 0
  }
  return {
    onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
      event.preventDefault()
      event.currentTarget.setPointerCapture(event.pointerId)
      input.pad[name] = 1
      input.target = null
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
  }
}

function Hud({
  locale,
  zone,
  onClose,
  touch,
  muted,
  onToggleSound,
}: {
  locale: Locale
  zone: string | null
  onClose: () => void
  touch: boolean
  muted: boolean
  onToggleSound: () => void
}) {
  const t = copy[locale]
  const dest = destinations.find((item) => item.id === zone)
  const dancer = useSyncExternalStore(subscribeDancer, getDancerState, getDancerState)
  const danceLabel = dancer.dancing
    ? locale === 'pt' ? 'Parar' : 'Idle'
    : locale === 'pt' ? 'Dançar' : 'Dance'
  return (
    <div className="hud">
      <div className="hud-top">
        <a className="back-link" href={homeHref(locale)}>
          ← {t.back}
        </a>
        <div>
          <a className="lang-link" href={worldPageHref('en')} hrefLang="en" aria-current={locale === 'en' ? 'page' : undefined}>
            EN
          </a>{' '}
          <a className="lang-link" href={worldPageHref('pt')} hrefLang="pt-BR" aria-current={locale === 'pt' ? 'page' : undefined}>
            PT
          </a>{' '}
          <button type="button" className="sound-toggle" aria-pressed={!muted} onClick={onToggleSound}>
            {muted ? t.soundOff : t.soundOn}
          </button>
        </div>
      </div>
      <p className="hint">{touch ? t.hintTouch : t.hint}</p>
      {dancer.near && (
        <button type="button" className="dance-prompt" onClick={toggleDancer}>
          <span className="dance-key">E</span>
          {danceLabel}
        </button>
      )}
      <div className="dpad">
        <button type="button" className="f" aria-label={t.dpad.f} {...padHandlers('f')}>▲</button>
        <button type="button" className="l" aria-label={t.dpad.l} {...padHandlers('l')}>◀</button>
        <button type="button" className="r" aria-label={t.dpad.r} {...padHandlers('r')}>▶</button>
        <button type="button" className="b" aria-label={t.dpad.b} {...padHandlers('b')}>▼</button>
      </div>
      {dest && (
        <aside className="panel" role="dialog" aria-labelledby="zone-title">
          <p className="panel-kicker">{t.arrived}</p>
          <h2 id="zone-title">{dest.label[locale]}</h2>
          <p>{dest.blurb[locale]}</p>
          <div className="panel-actions">
            <a className="open" href={dest.href(locale)}>
              {t.open}
            </a>
            <button type="button" className="close" onClick={onClose}>
              {t.close}
            </button>
          </div>
        </aside>
      )}
    </div>
  )
}

export interface WorldAppProps {
  locale: Locale
}

export default function WorldApp({ locale }: WorldAppProps) {
  const t = copy[locale]
  const [webgl] = useState(detectWebGL)
  const [quality] = useState<Quality>(detectQuality)
  const [ready, setReady] = useState(false)
  const [progress, setProgress] = useState(0)
  const [zone, setZone] = useState<string | null>(null)
  const dismissed = useRef<string | null>(null)
  const [touch, setTouch] = useState(false)
  const [crash, setCrash] = useState<string | null>(null)
  const [muted, setMuted] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  useSeagulls(muted)

  useKeyboard()

  useEffect(() => {
    preloadScenery()
    for (const slot of Object.values(landmarkSlots)) useGLTF.preload(slot.url)
  }, [])

  useEffect(() => {
    document.querySelectorAll('body > .world-boot').forEach((node) => node.setAttribute('hidden', ''))
  }, [])

  useEffect(() => subscribeZone((id) => {
    if (!id || dismissed.current === id) return
    dismissed.current = null
    setZone(id)
  }), [])

  useEffect(() => {
    const query = window.matchMedia('(pointer: coarse), (max-width: 820px)')
    const update = () => setTouch(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason instanceof Error ? event.reason.message : String(event.reason)
      setCrash(reason)
    }
    window.addEventListener('unhandledrejection', onRejection)
    return () => window.removeEventListener('unhandledrejection', onRejection)
  }, [])

  if (!webgl || crash) return <Fallback locale={locale} detail={crash ?? undefined} />

  return (
    <Boundary fallback={(message) => <Fallback locale={locale} detail={message} />}>
      <div className="world-app" data-ready={ready ? 'true' : 'false'}>
        <Canvas
          className="world-canvas"
          shadows="basic"
          dpr={quality === 'low' ? 1 : [1, 1.5]}
          gl={{
            antialias: quality === 'high',
            alpha: false,
            powerPreference: 'high-performance',
            stencil: false,
          }}
          camera={{
            position: [SPAWN.x + 0.15, 2.05, SPAWN.z + 5.6],
            fov: 56,
            near: 0.08,
            far: 140,
          }}
          onCreated={({ gl, camera }) => {
            gl.toneMapping = AgXToneMapping
            gl.toneMappingExposure = 1.08
            gl.outputColorSpace = SRGBColorSpace
            camera.lookAt(SPAWN.x, 0.85, SPAWN.z - 6.5)
          }}
        >
          <LoadProgress onProgress={setProgress} />
          <Suspense fallback={null}>
            <Experience locale={locale} onReady={onReady} quality={quality} />
          </Suspense>
        </Canvas>
        {ready && (
          <Hud
            locale={locale}
            zone={zone}
            touch={touch}
            muted={muted}
            onToggleSound={() => setMuted((value) => !value)}
            onClose={() => {
              if (zone) dismissed.current = zone
              setZone(null)
            }}
          />
        )}
        {!ready && (
          <div className="world-boot" role="status">
            <div className="boot-card">
              <p className="boot-kicker">{t.bootKicker}</p>
              <h1>{t.bootTitle}</h1>
              <p>
                {t.loading}
                {progress > 0 ? ` ${Math.round(progress)}%` : '…'}
              </p>
            </div>
          </div>
        )}
      </div>
    </Boundary>
  )
}
