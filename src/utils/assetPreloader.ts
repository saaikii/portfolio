/**
 * Non-blocking chunked asset preloader
 * Uses requestIdleCallback and idle frame deadline budget to preload
 * and decode assets strictly when the browser main thread has spare time,
 * eliminating initial load freezing and maintaining smooth 60fps rendering.
 */

const CRITICAL_ASSETS: readonly string[] = [
  "/favicon.png",
  "/tesda-logo.png",
  "/cisco-logo.png",
  "/supernatural_logo.png",
  "/nj-icon.jpg",
  "/hero_preview.jpg",
  "/projects/cemcdo-tourism/thumbnail.jpg",
  "/projects/gensantos-portal/thumbnail.jpg",
  "/projects/cemcdo-tourism/screenshot1.jpg",
  "/projects/cemcdo-tourism/screenshot2.jpg",
  "/projects/cemcdo-tourism/screenshot3.jpg",
  "/projects/gensantos-portal/screenshot1.jpg",
];

const loadedAssets = new Set<string>();

type IdleDeadlineType = {
  readonly didTimeout: boolean;
  timeRemaining: () => number;
};

type IdleCallbackHandle = number;

/**
 * Cross-browser helper for requestIdleCallback with a 16ms frame-budget fallback
 */
const requestIdle: (cb: (deadline: IdleDeadlineType) => void, options?: { timeout?: number }) => IdleCallbackHandle =
  typeof window !== "undefined" && "requestIdleCallback" in window
    ? (cb, opts) => (window as any).requestIdleCallback(cb, opts)
    : (cb) => {
        const start = performance.now();
        return window.setTimeout(() => {
          cb({
            didTimeout: false,
            timeRemaining: () => Math.max(0, 16 - (performance.now() - start)),
          });
        }, 1) as unknown as IdleCallbackHandle;
      };

const cancelIdle: (handle: IdleCallbackHandle) => void =
  typeof window !== "undefined" && "cancelIdleCallback" in window
    ? (handle) => (window as any).cancelIdleCallback(handle)
    : (handle) => clearTimeout(handle as unknown as number);

/**
 * Preloads a single image and decodes it asynchronously off the main thread.
 */
function preloadSingleAsset(src: string): Promise<boolean> {
  if (loadedAssets.has(src)) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const img = new Image();
    // Hint to browser that this is low priority background prefetching
    if ("fetchPriority" in img) {
      (img as any).fetchPriority = "low";
    }
    img.decoding = "async";
    img.src = src;

    const finalize = () => {
      loadedAssets.add(src);
      resolve(true);
    };

    if (img.complete) {
      if ("decode" in img) {
        img.decode().then(finalize).catch(finalize);
      } else {
        finalize();
      }
    } else {
      img.onload = () => {
        if ("decode" in img) {
          img.decode().then(finalize).catch(finalize);
        } else {
          finalize();
        }
      };
      img.onerror = () => {
        // Resolve anyway so queue continues smoothly without halting
        resolve(false);
      };
    }
  });
}

/**
 * Starts a chunked, idle-deadline scheduled asset preloader.
 * It yields execution whenever the frame budget falls below threshold,
 * preventing any main-thread blocking or frame drops.
 */
export function startSequentialPreload(
  onProgress?: (loaded: number, total: number, currentSrc: string) => void,
  onComplete?: () => void
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  let isCancelled = false;
  let currentIndex = 0;
  let idleHandle: IdleCallbackHandle | null = null;
  let fallbackTimer: number | null = null;
  const total = CRITICAL_ASSETS.length;

  const processQueue = async (deadline: IdleDeadlineType) => {
    if (isCancelled) return;

    // Process items in chunks as long as the browser has idle frame time remaining (> 6ms)
    while (
      currentIndex < total &&
      !isCancelled &&
      (deadline.timeRemaining() > 6 || deadline.didTimeout)
    ) {
      const src = CRITICAL_ASSETS[currentIndex];
      await preloadSingleAsset(src);

      if (isCancelled) return;

      currentIndex++;
      if (onProgress) {
        onProgress(currentIndex, total, src);
      }
    }

    if (isCancelled) return;

    // If there are more assets, schedule the next chunk in the next idle window
    if (currentIndex < total) {
      idleHandle = requestIdle(
        (nextDeadline) => {
          processQueue(nextDeadline);
        },
        { timeout: 1500 }
      );
    } else {
      if (onComplete) {
        onComplete();
      }
    }
  };

  // Initial delay: yield to let the primary layout and first frame paint seamlessly
  fallbackTimer = window.setTimeout(() => {
    if (isCancelled) return;
    idleHandle = requestIdle(
      (deadline) => {
        processQueue(deadline);
      },
      { timeout: 2000 }
    );
  }, 120);

  return () => {
    isCancelled = true;
    if (idleHandle !== null) {
      cancelIdle(idleHandle);
      idleHandle = null;
    }
    if (fallbackTimer !== null) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
  };
}
