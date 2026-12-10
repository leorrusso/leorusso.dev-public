import { useEffect, useRef } from 'react'
import { sim } from './input'

/**
 * Beach bed.
 * Seagull Beach Ambience Loop by kkenny101, Freesound 853455, CC0 1.0.
 * https://freesound.org/people/kkenny101/sounds/853455/
 * Gentle Shoreline Waves - Generative Ambient (loopable) by kkenny101, Freesound 852844, CC0 1.0.
 * https://freesound.org/people/kkenny101/sounds/852844/
 * Both re-encoded to mono. The full takes are kept so the loops stay seamless.
 * The mute toggle silences both. Waves stay quieter than the gulls and rise a little toward the beach.
 */
const GULLS = '/audio/seagulls-loop.mp3'
const WAVES = '/audio/waves-loop.mp3'

export function useSeagulls(muted: boolean): void {
  const mutedRef = useRef(muted)
  mutedRef.current = muted

  useEffect(() => {
    const gulls = new Audio(GULLS)
    const waves = new Audio(WAVES)
    for (const audio of [gulls, waves]) {
      audio.loop = true
      audio.preload = 'auto'
      audio.volume = 0
    }
    let started = false
    const start = () => {
      if (started) return
      started = true
      const play = (audio: HTMLAudioElement) => {
        audio.play().catch(() => {
          started = false
        })
      }
      play(gulls)
      play(waves)
    }
    window.addEventListener('pointerdown', start)
    window.addEventListener('keydown', start)
    let frame = 0
    const tick = () => {
      const towardBeach = Math.min(1, Math.max(0, (2 - sim.z) / 9))
      const silent = mutedRef.current
      gulls.volume = silent ? 0 : 0.06 + towardBeach * 0.22
      waves.volume = silent ? 0 : 0.03 + towardBeach * 0.1
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointerdown', start)
      window.removeEventListener('keydown', start)
      gulls.pause()
      waves.pause()
    }
  }, [])
}
