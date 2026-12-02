const frameRoot = "/hero-frames";
export const lastHeroFrame = 142;

type Frame = {
  image: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
};

async function decodeFrame(blob: Blob): Promise<Frame> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(blob);
    return { image: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
  }

  const url = URL.createObjectURL(blob);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
    return { image, width: image.naturalWidth, height: image.naturalHeight, release: () => { image.removeAttribute("src"); } };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function createHeroFrameSequence(
  canvas: HTMLCanvasElement,
  compact: boolean,
  onFrame: (frame: number) => void,
  onFailure: () => void,
) {
  const context = canvas.getContext("2d");
  if (!context) return null;

  // Budget decoded RGBA surfaces separately from the browser's compressed HTTP cache.
  const capacity = compact ? 12 : 8;
  const concurrency = compact ? 3 : 4;
  const folder = compact ? `${frameRoot}/compact` : frameRoot;
  const cache = new Map<number, Frame>();
  const loading = new Map<number, AbortController>();
  const failures = new Map<number, number>();
  let wanted = 0;
  let lead = 0;
  let direction = 1;
  let displayed = -1;
  let active = false;
  let disposed = false;
  let alignment = 0.5;

  const paint = (index: number, frame: Frame) => {
    const { width, height } = canvas;
    const scale = Math.max(width / frame.width, height / frame.height);
    const drawWidth = frame.width * scale;
    const drawHeight = frame.height * scale;
    context.drawImage(frame.image, (width - drawWidth) * alignment, (height - drawHeight) / 2, drawWidth, drawHeight);
  };

  const present = () => {
    if (!active || wanted === displayed) return;

    // Skip unavailable intermediate frames only in the current direction.
    // In-flight requests from an earlier direction cannot pull the playhead back.
    let next = displayed;
    for (const index of cache.keys()) {
      if (next < wanted && index > next && index <= wanted) next = index;
      else if (next > wanted && index < next && index >= wanted) next = index;
    }
    if (next === displayed) return;

    paint(next, cache.get(next)!);
    displayed = next;
    canvas.dataset.frame = String(next);
    onFrame(next);
  };

  const priorities = () => {
    const indices = new Set([wanted, lead]);
    if (displayed >= 0) indices.add(displayed);
    for (let offset = 1; indices.size < capacity; offset++) {
      for (const index of [lead + direction * offset, wanted + direction * offset, wanted - direction * offset]) {
        if (index >= 0 && index <= lastHeroFrame && indices.size < capacity) indices.add(index);
      }
    }
    return indices;
  };

  const retain = (index: number, frame: Frame) => {
    if (cache.size >= capacity) {
      const desired = priorities();
      let evict = -1;
      let score = -Infinity;
      for (const cached of cache.keys()) {
        if (cached === displayed) continue;
        const distance = Math.min(Math.abs(cached - wanted), Math.abs(cached - lead));
        const preference = distance + (desired.has(cached) ? 0 : lastHeroFrame + 1);
        if (preference > score) {
          evict = cached;
          score = preference;
        }
      }
      cache.get(evict)?.release();
      cache.delete(evict);
    }
    cache.set(index, frame);
    canvas.dataset.decodedFrames = String(cache.size);
  };

  const load = async (index: number, controller: AbortController) => {
    const filename = `frame-${String(index).padStart(4, "0")}.webp`;
    const options: RequestInit = { signal: controller.signal, cache: "force-cache" };
    try {
      let response = await fetch(`${folder}/${filename}`, options);
      if (compact && !response.ok) response = await fetch(`${frameRoot}/${filename}`, options);
      if (!response.ok) throw new Error(`Hero frame status ${response.status}`);
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      const frame = await decodeFrame(blob);
      if (controller.signal.aborted) {
        frame.release();
        return;
      }
      failures.delete(index);
      retain(index, frame);
      present();
    } catch {
      if (!controller.signal.aborted) failures.set(index, (failures.get(index) ?? 0) + 1);
    } finally {
      loading.delete(index);
      pump();
    }
  };

  const pump = () => {
    if (!active || disposed) return;
    if ((failures.get(wanted) ?? 0) >= 2 && !cache.has(wanted)) {
      onFailure();
      return;
    }
    const desired = priorities();
    for (const [index, controller] of loading) {
      if (!desired.has(index) && Math.min(Math.abs(index - wanted), Math.abs(index - lead)) > 5) {
        controller.abort();
      }
    }
    for (const index of desired) {
      if (loading.size >= concurrency) break;
      if (cache.has(index) || loading.has(index) || (failures.get(index) ?? 0) >= 2) continue;
      const controller = new AbortController();
      loading.set(index, controller);
      void load(index, controller);
    }
  };

  return {
    request(index: number, upcoming: number, scrollDirection: number) {
      if (wanted === index && lead === upcoming && direction === scrollDirection) return;
      wanted = index;
      lead = upcoming;
      direction = scrollDirection;
      canvas.dataset.targetFrame = String(index);
      present();
      pump();
    },
    resize(cssWidth: number, cssHeight: number) {
      if (!cssWidth || !cssHeight) return;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2);
      const scale = Math.min(pixelRatio, (compact ? 960 : 1600) / cssWidth, (compact ? 960 : 1100) / cssHeight);
      const width = Math.max(1, Math.round(cssWidth * scale));
      const height = Math.max(1, Math.round(cssHeight * scale));
      const nextAlignment = window.matchMedia("(min-width: 64rem)").matches ? 0.5 : 0.58;
      if (canvas.width === width && canvas.height === height && alignment === nextAlignment) return;

      alignment = nextAlignment;
      canvas.width = width;
      canvas.height = height;
      const frame = cache.get(displayed);
      if (frame) paint(displayed, frame);
    },
    setActive(next: boolean) {
      if (active === next || disposed) return;
      active = next;
      if (active) {
        present();
        pump();
        return;
      }
      for (const controller of loading.values()) controller.abort();
      for (const [index, frame] of cache) {
        if (index === displayed) continue;
        frame.release();
        cache.delete(index);
      }
      canvas.dataset.decodedFrames = String(cache.size);
    },
    dispose() {
      disposed = true;
      for (const controller of loading.values()) controller.abort();
      for (const frame of cache.values()) frame.release();
      cache.clear();
      delete canvas.dataset.frame;
      delete canvas.dataset.targetFrame;
      delete canvas.dataset.decodedFrames;
    },
  };
}
