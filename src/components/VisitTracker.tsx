"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { activeVisit, type Visit } from "@/lib/visits";

const key = "hometna:visit";
let memory: Visit | null = null;
let pending = false;

function current(): Visit | null {
  try { return JSON.parse(localStorage.getItem(key) || "null") ?? memory; }
  catch { return memory; }
}

function save(visit: Visit) {
  memory = visit;
  try { localStorage.setItem(key, JSON.stringify(visit)); }
  catch { /* Storage disabled. Keep the visit for this page lifetime. */ }
}

function track() {
  if (document.hidden || !navigator.onLine) return;
  const now = Date.now();
  if (memory && now >= memory.last && now - memory.last < 10_000) return;
  const visit = activeVisit(current(), now, () => crypto.randomUUID());
  save(visit);
  if (visit.recorded || pending) return;
  pending = true;
  void fetch("/api/visits", {
    method: "POST", headers: { "x-hometna-visit": visit.id }, keepalive: true,
    credentials: "omit", referrerPolicy: "no-referrer",
  }).then(response => {
    const latest = current();
    if (response.ok && latest?.id === visit.id) save({ ...latest, recorded: true });
  }).catch(() => { /* Retry with the same ID on later activity. */ })
    .finally(() => { pending = false; });
}

export function VisitTracker() {
  const path = usePathname();
  useEffect(() => {
    if (path.split("/")[2] === "admin" || !window.crypto?.randomUUID) return;
    track();
    const events = ["pageshow", "online", "pointerdown", "keydown", "scroll", "focus"];
    events.forEach(event => window.addEventListener(event, track, { passive: true }));
    document.addEventListener("visibilitychange", track);
    return () => {
      events.forEach(event => window.removeEventListener(event, track));
      document.removeEventListener("visibilitychange", track);
    };
  }, [path]);
  return null;
}
