export interface Visit { id: string; last: number; recorded: boolean }

export function activeVisit(previous: Visit | null, now: number, newId: () => string): Visit {
  if (previous && typeof previous.id === "string" && Number.isFinite(previous.last)
    && now >= previous.last && now - previous.last < 30 * 60_000) {
    return { ...previous, last: now };
  }
  return { id: newId(), last: now, recorded: false };
}
