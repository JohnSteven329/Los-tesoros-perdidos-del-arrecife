/** Estado independiente del motor gráfico. El reloj ambiental se puede detener. */
export class SearchGame {
  constructor(treasures, duration) {
    this.names = new Map(treasures.map(({ id, name }) => [id, name]));
    this.treasures = treasures;
    this.duration = duration;
    this.reset();
  }

  reset() {
    this.found = new Set();
    this.discoveries = new Map();
    this.paused = false;
    this.light = 0;
    this.time = 0;
    this.elapsed = 0;
    this.hintsUsed = 0;
    this.hints = new Map();
    this.victoryShown = false;
  }

  get complete() { return this.found.size === this.names.size; }

  // Una primera orientación para cada pieza pendiente, luego pistas más concretas.
  hint() {
    let piece, minimum = Infinity;
    for (const item of this.treasures) {
      const count = this.hints.get(item.id) ?? 0;
      if (!this.found.has(item.id) && count < minimum && item.hints?.length) {
        minimum = count;
        piece = item;
      }
    }
    if (!piece) return null;
    this.hintsUsed++;
    this.hints.set(piece.id, minimum + 1);
    return piece.hints[Math.min(minimum, piece.hints.length - 1)];
  }

  discover(id) {
    if (!this.names.has(id) || this.found.has(id)) return false;
    this.found.add(id);
    this.discoveries.set(id, 0);
    return true;
  }

  advance(delta) {
    if (!this.paused) {
      this.time += delta;
      if (!this.complete) this.elapsed += delta;
    }
    for (const [id, seconds] of this.discoveries) {
      const next = seconds + delta;
      if (next >= this.duration) this.discoveries.delete(id);
      else this.discoveries.set(id, next);
    }
  }

  takeVictory() {
    if (this.victoryShown || this.found.size !== this.names.size || this.discoveries.size) {
      return false;
    }
    this.victoryShown = true;
    return true;
  }
}

/** FPS de presentación: cuadros / tiempo real, independientemente del delta de simulación. */
export class FrameMeter {
  constructor() { this.reset(); }

  reset() {
    this.frames = 0;
    this.seconds = 0;
    this.windowFrames = 0;
    this.windowTime = 0;
    this.fps = 0;
    this.average = 0;
  }

  sample(seconds) {
    if (seconds <= 0) return false;
    this.frames++;
    this.seconds += seconds;
    this.windowFrames++;
    this.windowTime += seconds;
    if (this.windowTime < 0.5) return false;
    this.fps = this.windowFrames / this.windowTime;
    this.average = this.frames / this.seconds;
    this.windowFrames = 0;
    this.windowTime = 0;
    return true;
  }
}
