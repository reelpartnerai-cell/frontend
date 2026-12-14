'use client';

import { useEffect, useRef } from 'react';

const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
const STORE = 'rp_utm';

/** Captures UTM parameters on first landing (kept in sessionStorage) so they survive in-page navigation. */
export function useUtm() {
  const ref = useRef<Record<string, string>>({});
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const found: Record<string, string> = {};
      for (const k of KEYS) {
        const v = params.get(k);
        if (v) found[k.replace(/_(\w)/g, (_, c: string) => c.toUpperCase())] = v.slice(0, 200);
      }
      if (Object.keys(found).length) sessionStorage.setItem(STORE, JSON.stringify(found));
      ref.current = JSON.parse(sessionStorage.getItem(STORE) ?? '{}') as Record<string, string>;
    } catch {
      ref.current = {};
    }
  }, []);
  return ref;
}
