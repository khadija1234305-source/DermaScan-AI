"use client";

import type { AnalysisResponsePayload } from "@/lib/ai/types";

const SESSION_KEY = "dermascan_latest_result_v1";
const SESSION_EVENT = "dermascan_session_updated";

export interface StoredAnalysisSession {
  imageDataUrl: string | null;
  fileName: string;
  payload: AnalysisResponsePayload;
}

let cachedRaw: string | null = null;
let cachedParsed: StoredAnalysisSession | null = null;

export function saveLatestAnalysisSession(entry: StoredAnalysisSession): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(entry));
  } catch {
    try {
      window.sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ ...entry, imageDataUrl: null })
      );
    } catch {
      // Ignore storage quota errors
    }
  }
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function loadLatestAnalysisSession(): StoredAnalysisSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    cachedRaw = raw;
    cachedParsed = raw ? (JSON.parse(raw) as StoredAnalysisSession) : null;
    return cachedParsed;
  } catch {
    return null;
  }
}

export function subscribeAnalysisSession(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(SESSION_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SESSION_EVENT, callback);
  };
}

export function clearLatestAnalysisSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
    cachedRaw = null;
    cachedParsed = null;
  } catch {
    // Ignore
  }
  window.dispatchEvent(new Event(SESSION_EVENT));
}
