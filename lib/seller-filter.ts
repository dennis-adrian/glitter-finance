"use client";

// Which sellers Ventas and Reportes show, kept in localStorage so the choice
// survives the app being reloaded after a long time in the background. The
// local data teardown removes it at logout or when another account uses this
// browser. Storage can be blocked or full (private windows, site data
// settings); the filter then just is not kept, and lasts until a reload.

import { useCallback, useMemo, useSyncExternalStore } from "react";

export const SELLER_FILTER_KEY = "glitter-pos-seller-filter-v1";

/** Another puesto's choice, or anything unreadable, counts as no filter. */
export function parseSellerFilter(
  raw: string | null,
  tenantId: string | null
): string[] {
  if (!raw || !tenantId) return [];
  try {
    const saved = JSON.parse(raw) as {
      tenantId?: unknown;
      sellerIds?: unknown;
    };
    if (saved.tenantId !== tenantId || !Array.isArray(saved.sellerIds)) {
      return [];
    }
    return [
      ...new Set(
        saved.sellerIds.filter(
          (id): id is string => typeof id === "string" && id !== ""
        )
      ),
    ];
  } catch {
    return [];
  }
}

/** Adds the seller to the choice, or takes them out of it. */
export function toggleSeller(selected: readonly string[], userId: string) {
  return selected.includes(userId)
    ? selected.filter((id) => id !== userId)
    : [...selected, userId];
}

/**
 * The sellers to keep, or null for everyone. A chosen seller the filter no
 * longer offers (they left the puesto and none of their sales are loaded) is
 * skipped rather than filtering every sale out with no chip to undo it.
 */
export function activeSellerIds(
  selected: readonly string[],
  options: readonly { userId: string }[]
): ReadonlySet<string> | null {
  const offered = new Set(options.map((option) => option.userId));
  const active = selected.filter((id) => offered.has(id));
  return active.length ? new Set(active) : null;
}

function localStorageOrNull(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

// What the hook reads when storage cannot keep the choice.
let unsaved: string | null = null;
let storageWorks = true;
const listeners = new Set<() => void>();

function readRaw(): string | null {
  if (!storageWorks) return unsaved;
  try {
    return localStorageOrNull()?.getItem(SELLER_FILTER_KEY) ?? null;
  } catch {
    return unsaved;
  }
}

function writeRaw(raw: string | null) {
  unsaved = raw;
  try {
    const storage = localStorageOrNull();
    if (!storage) {
      storageWorks = false;
    } else if (raw === null) {
      storage.removeItem(SELLER_FILTER_KEY);
    } else {
      storage.setItem(SELLER_FILTER_KEY, raw);
    }
  } catch (error) {
    storageWorks = false;
    console.warn("[seller filter] could not be saved", error);
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab of the same puesto changing the filter.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The choice in effect for this puesto: the saved one, or the unsaved. */
export function currentSellerFilter(tenantId: string | null) {
  return parseSellerFilter(readRaw(), tenantId);
}

/**
 * Drops the choice held in memory and tells the screens showing it. The
 * local data teardown calls this after removing the saved one: the page may
 * not reload afterwards, and where storage is blocked the choice only ever
 * lived here.
 */
export function resetSellerFilter() {
  unsaved = null;
  for (const listener of listeners) listener();
}

export function saveSellerFilter(tenantId: string, sellerIds: string[]) {
  writeRaw(sellerIds.length ? JSON.stringify({ tenantId, sellerIds }) : null);
}

/** The saved choice for this puesto, and how to change it. */
export function useSellerFilter(tenantId: string | null) {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const sellerIds = useMemo(
    () => parseSellerFilter(raw, tenantId),
    [raw, tenantId]
  );
  const setSellerIds = useCallback(
    (next: string[]) => {
      if (tenantId) saveSellerFilter(tenantId, next);
    },
    [tenantId]
  );
  return { sellerIds, setSellerIds };
}
