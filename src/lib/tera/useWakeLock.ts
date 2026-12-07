"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Screen Wake Lock: lo schermo resta acceso solo se l'utente lo chiede,
   e solo finché la Modalità cucina è aperta. Il browser lo rilascia da solo
   quando la scheda va in background: lo riprendiamo al ritorno. */

type Sentinel = { release: () => Promise<void>; addEventListener: (t: "release", cb: () => void) => void };
type WakeLockNavigator = Navigator & { wakeLock?: { request: (type: "screen") => Promise<Sentinel> } };

export function useWakeLock() {
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wanted = useRef(false);
  const sentinel = useRef<Sentinel | null>(null);

  useEffect(() => {
    setSupported(typeof navigator !== "undefined" && "wakeLock" in navigator);
  }, []);

  const acquire = useCallback(async () => {
    const nav = navigator as WakeLockNavigator;
    if (!nav.wakeLock) return;
    try {
      const s = await nav.wakeLock.request("screen");
      sentinel.current = s;
      setActive(true);
      setError(null);
      s.addEventListener("release", () => {
        sentinel.current = null;
        setActive(false);
      });
    } catch {
      setActive(false);
      setError("Il browser non ha concesso di tenere acceso lo schermo.");
    }
  }, []);

  const release = useCallback(async () => {
    wanted.current = false;
    const s = sentinel.current;
    sentinel.current = null;
    setActive(false);
    try {
      await s?.release();
    } catch {
      /* già rilasciato */
    }
  }, []);

  const request = useCallback(async () => {
    wanted.current = true;
    await acquire();
  }, [acquire]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && wanted.current && !sentinel.current) acquire();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      sentinel.current?.release().catch(() => undefined);
    };
  }, [acquire]);

  return { supported, active, error, request, release };
}
