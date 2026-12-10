const listeners = new Set<(id: string | null) => void>()
const inside = new Set<string>()

function emit(): void {
  const id = inside.values().next().value ?? null
  listeners.forEach((listener) => listener(id))
}

export function enterZone(id: string): void {
  inside.add(id)
  emit()
}

export function exitZone(id: string): void {
  inside.delete(id)
  emit()
}

export function subscribeZone(listener: (id: string | null) => void): () => void {
  listeners.add(listener)
  listener(inside.values().next().value ?? null)
  return () => listeners.delete(listener)
}
