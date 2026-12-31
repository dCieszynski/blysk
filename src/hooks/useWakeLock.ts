import { useEffect } from 'react';

/** Nie pozwala ekranowi zgasnąć, dopóki active jest prawdą. */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let stopped = false;
    let lock: WakeLockSentinel | undefined;

    const request = async () => {
      try {
        const next = await navigator.wakeLock.request('screen');
        if (stopped) await next.release();
        else lock = next;
      } catch {
        // Np. tryb oszczędzania baterii. Gra działa dalej, tylko ekran może zgasnąć.
      }
    };
    // System zdejmuje blokadę po wyjściu z karty, więc po powrocie prosimy ponownie.
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void request();
    };

    void request();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', onVisibility);
      void lock?.release();
    };
  }, [active]);
}
