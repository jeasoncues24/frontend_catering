export function upsertById<T extends { id: string, quantity: number }>(
  list: T[],
  incoming: T
): T[] {
  const idx = list.findIndex(i => i.id === incoming.id)
  if (idx === -1) return [...list, incoming]
  const copy = [...list]
  copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + incoming.quantity }
  return copy
}

export function mergeById<T extends { id: string, quantity: number }>(items: T[]): T[] {
  const map = new Map<string, T>()
  for (const it of items) {
    const prev = map.get(it.id)
    if (!prev) {
      map.set(it.id, { ...it })
    } else {
      map.set(it.id, { ...prev, quantity: prev.quantity + it.quantity })
    }
  }
  return Array.from(map.values())
}
