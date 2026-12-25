export interface TransitionOrigin {
  x: number;
  y: number;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (updateCallback: () => void) => {
    finished: Promise<void>;
  };
};

/**
 * Animates theme or appearance switches using the native View Transitions API
 * (circular reveal radiating from the clicked control), with a clean CSS
 * transition fallback for browsers without support or reduced-motion users.
 */
export function runThemeTransition(
  applyUpdate: () => void,
  origin?: TransitionOrigin
): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    applyUpdate();
    return;
  }

  const prefersReduced =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (prefersReduced) {
    applyUpdate();
    return;
  }

  const root = document.documentElement;
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const maxX = Math.max(x, window.innerWidth - x);
  const maxY = Math.max(y, window.innerHeight - y);
  const radius = Math.hypot(maxX, maxY);

  root.style.setProperty('--tx', `${Math.round(x)}px`);
  root.style.setProperty('--ty', `${Math.round(y)}px`);
  root.style.setProperty('--tr', `${Math.ceil(radius)}px`);

  const doc = document as ViewTransitionDocument;
  if (typeof doc.startViewTransition === 'function') {
    try {
      doc.startViewTransition(() => {
        applyUpdate();
      });
      return;
    } catch {
      // Fall through to CSS class transition
    }
  }

  root.classList.add('theme-switching');
  applyUpdate();
  window.setTimeout(() => {
    root.classList.remove('theme-switching');
  }, 320);
}
