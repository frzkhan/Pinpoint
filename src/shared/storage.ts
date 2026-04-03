import type { Annotation, PageSession } from './types.ts';
import { KEY_PREFIX } from './constants.ts';

export function normalizeUrl(url: string): string {
  try {
    const u = new URL(url);
    return u.origin + u.pathname;
  } catch {
    return url;
  }
}

function sessionKey(url: string): string {
  return KEY_PREFIX + normalizeUrl(url);
}

export async function getSession(url: string): Promise<PageSession | null> {
  const key = sessionKey(url);
  const result = await chrome.storage.local.get(key);
  return (result[key] as PageSession) ?? null;
}

export async function saveSession(session: PageSession): Promise<void> {
  const key = sessionKey(session.url);
  await chrome.storage.local.set({ [key]: session });
}

export async function addAnnotation(url: string, annotation: Annotation): Promise<void> {
  const normalized = normalizeUrl(url);
  const existing = await getSession(normalized);
  const now = Date.now();

  if (existing) {
    existing.annotations.push(annotation);
    existing.updatedAt = now;
    await saveSession(existing);
  } else {
    const session: PageSession = {
      url: normalized,
      annotations: [annotation],
      createdAt: now,
      updatedAt: now,
    };
    await saveSession(session);
  }
}

export async function removeAnnotation(url: string, id: string): Promise<void> {
  const normalized = normalizeUrl(url);
  const existing = await getSession(normalized);
  if (!existing) return;
  existing.annotations = existing.annotations.filter(a => a.id !== id);
  existing.updatedAt = Date.now();
  await saveSession(existing);
}

export async function clearSession(url: string): Promise<void> {
  const key = sessionKey(url);
  await chrome.storage.local.remove(key);
}

export async function getAllSessions(): Promise<PageSession[]> {
  const all = await chrome.storage.local.get(null);
  return Object.entries(all)
    .filter(([k]) => k.startsWith(KEY_PREFIX))
    .map(([, v]) => v as PageSession);
}
