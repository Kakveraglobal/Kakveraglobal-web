import { useEffect, useRef } from 'react';

/** Sign out after this much inactivity. */
export const IDLE_TIMEOUT_MS = 10 * 60 * 1000;

export const IDLE_LOGOUT_FLAG = 'veygo-idle-logout';

const ACTIVITY_EVENTS: Array<keyof WindowEventMap> = [
  'mousedown',
  'mousemove',
  'keydown',
  'touchstart',
  'scroll',
  'click',
  'wheel',
];

/**
 * Logs the user out when they are idle for IDLE_TIMEOUT_MS.
 * Only active while `enabled` is true (typically when signed in).
 */
export function useIdleLogout(enabled: boolean, onIdle: () => void) {
  const onIdleRef = useRef(onIdle);
  onIdleRef.current = onIdle;

  useEffect(() => {
    if (!enabled) return;

    let timerId = 0;
    let lastActivity = Date.now();
    let fired = false;

    const fire = () => {
      if (fired) return;
      fired = true;
      try {
        sessionStorage.setItem(IDLE_LOGOUT_FLAG, '1');
      } catch {
        /* ignore */
      }
      onIdleRef.current();
    };

    const schedule = () => {
      window.clearTimeout(timerId);
      const remaining = IDLE_TIMEOUT_MS - (Date.now() - lastActivity);
      timerId = window.setTimeout(fire, Math.max(0, remaining));
    };

    const markActivity = () => {
      lastActivity = Date.now();
      schedule();
    };

    const onVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastActivity >= IDLE_TIMEOUT_MS) {
        fire();
        return;
      }
      schedule();
    };

    ACTIVITY_EVENTS.forEach((event) => {
      window.addEventListener(event, markActivity, { passive: true });
    });
    document.addEventListener('visibilitychange', onVisibility);
    schedule();

    return () => {
      window.clearTimeout(timerId);
      ACTIVITY_EVENTS.forEach((event) => {
        window.removeEventListener(event, markActivity);
      });
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled]);
}
