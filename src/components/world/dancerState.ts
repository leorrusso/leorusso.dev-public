type DancerState = { near: boolean; dancing: boolean }

let snapshot: DancerState = { near: false, dancing: false }
const listeners = new Set<() => void>()

export function getDancerState(): DancerState {
  return snapshot
}

export function subscribeDancer(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function emit(): void {
  for (const listener of listeners) listener()
}

export function setDancerNear(near: boolean): void {
  if (snapshot.near === near) return
  snapshot = { near, dancing: near ? snapshot.dancing : false }
  emit()
}

export function toggleDancer(): void {
  if (!snapshot.near) return
  snapshot = { near: true, dancing: !snapshot.dancing }
  emit()
}
