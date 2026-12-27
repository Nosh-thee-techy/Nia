import {
  dismissGuideState,
  emptyGuides,
  mergeGuideState,
  parseGuideState,
  type GuideId,
  type GuideState,
} from "@/lib/guides";

const KEY = "nia-guides";

let snapshot: GuideState = emptyGuides;
let clientView: { ready: boolean; state: GuideState } = { ready: true, state: emptyGuides };
const serverView: { ready: boolean; state: GuideState } = { ready: false, state: emptyGuides };
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function readRaw(): GuideState {
  if (typeof window === "undefined") return emptyGuides;
  try {
    return parseGuideState(JSON.parse(localStorage.getItem(KEY) ?? "null"));
  } catch {
    return emptyGuides;
  }
}

function writeState(next: GuideState) {
  localStorage.setItem(KEY, JSON.stringify(next));
  snapshot = next;
  clientView = { ready: true, state: next };
  emit();
  return next;
}

export function readGuides(): GuideState {
  if (typeof window === "undefined") return emptyGuides;
  snapshot = readRaw();
  return snapshot;
}

export function dismissGuide(id: GuideId | "all") {
  return writeState(dismissGuideState(readGuides(), id));
}

export function resetGuides() {
  return writeState(emptyGuides);
}

export function mergeRemoteGuides(remote: unknown) {
  const merged = mergeGuideState(readGuides(), parseGuideState(remote));
  return writeState(merged);
}

export function subscribeGuides(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) {
      snapshot = readRaw();
      clientView = { ready: true, state: snapshot };
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getGuideSnapshot() {
  if (typeof window === "undefined") return emptyGuides;
  const next = readRaw();
  if (JSON.stringify(snapshot) !== JSON.stringify(next)) snapshot = next;
  return snapshot;
}

export function getGuideServerSnapshot() {
  return emptyGuides;
}

export function getGuideViewSnapshot() {
  const state = getGuideSnapshot();
  if (clientView.state !== state) clientView = { ready: true, state };
  return clientView;
}

export function getGuideViewServerSnapshot() {
  return serverView;
}
