import type { FactoryState, Idea } from "./types";

const BASE = import.meta.env.VITE_SLUICE_API ?? "";

export async function fetchState(): Promise<FactoryState> {
  const res = await fetch(`${BASE}/api/state`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function subscribeState(
  onUpdate: (state: FactoryState) => void,
  onStatus: (connected: boolean) => void
): () => void {
  const es = new EventSource(`${BASE}/api/events`);
  es.onopen = () => onStatus(true);
  es.onerror = () => onStatus(false);
  es.onmessage = (ev) => {
    try {
      onUpdate(JSON.parse(ev.data));
      onStatus(true);
    } catch {
      // ignore malformed keepalive
    }
  };
  return () => es.close();
}

export async function resolveDecision(id: string, choice: number, because: string) {
  const res = await fetch(`${BASE}/api/decisions/${encodeURIComponent(id)}/resolve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ choice, because }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<{ saved: string }>;
}

export async function createIdea(idea: Pick<Idea, "title" | "source" | "project" | "notes">) {
  const res = await fetch(`${BASE}/api/ideas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(idea),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<Idea>;
}

export async function updateIdeaStage(
  id: string,
  patch: { stage?: string; notes?: string; done_when?: string[] }
) {
  const res = await fetch(`${BASE}/api/ideas/${encodeURIComponent(id)}/stage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<Idea>;
}

export async function promoteIdea(id: string) {
  const res = await fetch(`${BASE}/api/ideas/${encodeURIComponent(id)}/promote`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<{ task: string }>;
}

export async function updateSkill(name: string, text: string) {
  const res = await fetch(`${BASE}/api/skills/${encodeURIComponent(name)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function runGateCheck() {
  const res = await fetch(`${BASE}/api/check`, { method: "POST" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function runQueueCycle() {
  const res = await fetch(`${BASE}/api/queue/cycle`, { method: "POST" });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<{ ok: boolean; landed: number }>;
}
