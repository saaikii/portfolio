/**
 * Sequential asset preloader
 * Loads and decodes assets one-by-one with micro-delays to prevent
 * network congestion, CPU stuttering, and frame drops.
 */

const CRITICAL_ASSETS: string[] = [
  "/favicon.png",
  "/tesda-logo.png",
  "/cisco-logo.png",
  "/supernatural_logo.png",
  "/nj-icon.jpg",
  "/hero_preview.jpg",
  "/oneko.gif",
  "/projects/cemcdo-tourism/thumbnail.jpg",
  "/projects/gensantos-portal/thumbnail.jpg",
  "/projects/cemcdo-tourism/screenshot1.jpg",
  "/projects/cemcdo-tourism/screenshot2.jpg",
  "/projects/cemcdo-tourism/screenshot3.jpg",
  "/projects/gensantos-portal/screenshot1.jpg",
];

const loadedAssets = new Set<string>();

/**
 * Preloads a single image and decodes it off the main thread.
 */
function preloadSingleAsset(src: string): Promise<boolean> {
  if (loadedAssets.has(src)) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const img = new Image();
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
        // Resolve anyway so queue continues without blocking
        resolve(false);
      };
    }
  });
}

/**
 * Sequentially preloads all assets one by one with a small yield delay
 * so UI interactions, Framer Motion animations, and canvas remain 60fps smooth.
 */
export function startSequentialPreload(
  onProgress?: (loaded: number, total: number, currentSrc: string) => void,
  onComplete?: () => void
): () => void {
  let isCancelled = false;
  const total = CRITICAL_ASSETS.length;

  const runQueue = async () => {
    for (let i = 0; i < CRITICAL_ASSETS.length; i++) {
      if (isCancelled) break;

      const src = CRITICAL_ASSETS[i];
      await preloadSingleAsset(src);

      if (isCancelled) break;
      if (onProgress) {
        onProgress(i + 1, total, src);
      }

      // Small yield delay (40ms) to give the event loop and GPU breathing room between downloads
      await new Promise((r) => setTimeout(r, 40));
    }

    if (!isCancelled && onComplete) {
      onComplete();
    }
  };

  // Run when browser is idle to avoid initial render blocking
  if (typeof window !== "undefined") {
    if ("requestIdleCallback" in window) {
      (window as any).requestIdleCallback(() => {
        runQueue();
      });
    } else {
      setTimeout(runQueue, 100);
    }
  }

  return () => {
    isCancelled = true;
  };
}
