import { computed, Injectable, signal } from '@angular/core';
import type { GrdDigitalZone } from '@gridify/studio';

/** A kart: its number, the name of its driver and its color on the board. */
export interface Kart {
  readonly id: number;
  readonly name: string;
  readonly color: string;
}

/** A lap that a kart finished: whose it was, how long it took (ms), and how good it was. */
export interface Lap {
  readonly kart: Kart;
  readonly time: number;
  /** `fastest`: the best of the race so far; `personal`: the best of this kart; else `slower`. */
  readonly kind: 'fastest' | 'personal' | 'slower';
}

/** A place in the race: the kart, the laps it finished, its gap to the leader at the line (ms). */
export interface Place {
  readonly kart: Kart;
  readonly laps: number;
  /** `null` until the kart crossed the line once. */
  readonly gap: number | null;
}

/** The flag: on the grid, race on (green), slow down (yellow), stopped (red), over (chequered). */
export type Flag = 'grid' | 'green' | 'yellow' | 'red' | 'finish';

/** The karts of the race. */
export const KARTS: Kart[] = [
  { id: 1, name: 'Ana', color: '#ef4444' },
  { id: 2, name: 'Ben', color: '#3b82f6' },
  { id: 3, name: 'Cleo', color: '#14b8a6' },
  { id: 4, name: 'Dan', color: '#eab308' },
  { id: 5, name: 'Eva', color: '#ec4899' },
];

/** The laps of a race. */
export const LAPS = 8;

/** The colors of the speed: green, orange from 65 km/h, red from 75 km/h. */
export const SPEED_ZONES: GrdDigitalZone[] = [
  { from: 0, variant: 'success' },
  { from: 65, variant: 'warning' },
  { from: 75, variant: 'danger' },
];

/** A kart on the track: the laps it finished, how far it is in the lap (0 to 1), and its times. */
interface Run {
  readonly kart: Kart;
  /** The time of a good lap of this kart, ms. */
  readonly pace: number;
  laps: number;
  distance: number;
  /** When it started the lap it drives now (the time of the race, ms). */
  lapStart: number;
  /** How long the lap it drives now takes at full speed, ms. */
  lapTime: number;
  best: number | null;
  gap: number | null;
}

/**
 * A pretend race of go-karts on a short track. While the race runs, the karts drive; a kart that
 * crosses the line finishes a lap, and the first kart to finish all the laps wins. A yellow flag
 * slows the karts down, a red flag stops the race.
 */
@Injectable({ providedIn: 'root' })
export class Race {
  /** What the flag says. */
  readonly flag = signal<Flag>('grid');
  /** The countdown to the start runs. */
  readonly counting = signal(false);
  /** The race runs: the karts drive and the clock of the race goes. */
  readonly running = computed(() => this.flag() === 'green' || this.flag() === 'yellow');

  /** The karts in their order, the leader first. */
  readonly places = signal<Place[]>([]);
  /** The lap the leader drives now (the last one once the race is over). */
  readonly lap = computed(() => Math.min(LAPS, (this.places()[0]?.laps ?? 0) + 1));
  /** The last lap that a kart finished. */
  readonly lastLap = signal<Lap | null>(null);
  /** The fastest lap of the race. */
  readonly bestLap = signal<Lap | null>(null);
  /** The speed of the leader, km/h. */
  readonly speed = signal(0);
  /** The kart that won. */
  readonly winner = signal<Kart | null>(null);

  /** What race control says. */
  readonly message = computed(() => {
    switch (this.flag()) {
      case 'grid':
        return this.counting() ? 'Lights on: get ready' : 'Karts on the grid';
      case 'green':
        return 'Green flag: race on';
      case 'yellow':
        return 'Yellow flag: slow down';
      case 'red':
        return 'Red flag: race stopped';
      case 'finish':
        return `${this.winner()?.name} wins the race`;
    }
  });

  /** The time of the race, ms: it goes while the race runs. */
  private time = 0;
  /** The karts on the track. */
  private runs: Run[] = [];
  /** When the leader finished each lap (the time of the race): the gaps are counted from it. */
  private leaderAt: number[] = [];

  constructor() {
    this.reset();
    let last = Date.now();
    setInterval(() => {
      const now = Date.now();
      // In steps of a tenth of a second: a tab that was in the background catches up at once.
      for (let ms = now - last; ms > 0 && this.running(); ms -= 100) this.drive(Math.min(ms, 100));
      last = now;
    }, 100);
  }

  /** The lights went out: the race starts. */
  go(): void {
    if (this.flag() === 'grid') this.flag.set('green');
  }

  /** A yellow flag, or green again after one. */
  yellow(): void {
    if (this.flag() === 'green') this.flag.set('yellow');
    else if (this.flag() === 'yellow') this.flag.set('green');
    this.publish();
  }

  /** A red flag stops the race; after one the race goes on. */
  red(): void {
    if (this.running()) this.flag.set('red');
    else if (this.flag() === 'red') this.flag.set('green');
    this.publish();
  }

  /** The karts back on the grid, for a new race. */
  reset(): void {
    this.flag.set('grid');
    this.counting.set(false);
    this.time = 0;
    this.leaderAt = [];
    this.runs = KARTS.map((kart, i) => {
      const pace = 14200 + i * 200;
      return {
        kart,
        pace,
        laps: 0,
        distance: 0,
        lapStart: 0,
        lapTime: pace,
        best: null,
        gap: null,
      };
    });
    this.lastLap.set(null);
    this.bestLap.set(null);
    this.winner.set(null);
    this.publish();
  }

  /** The karts drive for `ms` milliseconds of the race. */
  private drive(ms: number): void {
    // Under a yellow flag every kart drives at 70 % of its speed.
    const slow = this.flag() === 'yellow' ? 0.7 : 1;
    this.time += ms;
    for (const run of this.runs) {
      run.distance += (ms * slow) / run.lapTime;
      if (run.distance < 1) continue;
      // The moment it crossed the line, inside these milliseconds.
      const crossed = this.time - ((run.distance - 1) * run.lapTime) / slow;
      this.finishLap(run, crossed - run.lapStart);
      run.laps++;
      run.distance -= 1;
      run.lapStart = crossed;
      // The next lap: the pace of the kart and a little luck, from 0.3 s faster to 0.7 s slower.
      run.lapTime = run.pace - 300 + Math.random() * 1000;
      // The first kart at the end of a lap leads; the others are behind it by the time between.
      this.leaderAt[run.laps] ??= crossed;
      run.gap = crossed - this.leaderAt[run.laps];
      if (run.laps === LAPS) {
        this.winner.set(run.kart);
        this.flag.set('finish');
        break;
      }
    }
    this.publish();
  }

  /** A kart finished a lap: is it the fastest of the race, the best of the kart, or neither? */
  private finishLap(run: Run, time: number): void {
    const best = this.bestLap();
    let kind: Lap['kind'] = 'slower';
    if (!best || time < best.time) kind = 'fastest';
    else if (run.best === null || time < run.best) kind = 'personal';
    if (run.best === null || time < run.best) run.best = time;
    const lap: Lap = { kart: run.kart, time, kind };
    if (kind === 'fastest') this.bestLap.set(lap);
    this.lastLap.set(lap);
  }

  /** The signals after a step: the order of the karts and the speed of the leader. */
  private publish(): void {
    // As on a timing board: more laps first; with as many laps, the first one over the line.
    const order = [...this.runs].sort((a, b) => b.laps - a.laps || a.lapStart - b.lapStart);
    this.places.set(order.map((run) => ({ kart: run.kart, laps: run.laps, gap: run.gap })));
    // Three straights and three corners in a lap: 42 km/h in a corner, up to 78 km/h on a straight.
    const slow = this.flag() === 'yellow' ? 0.7 : 1;
    const curve = Math.sin(order[0].distance * Math.PI * 3) ** 2;
    this.speed.set(this.running() ? Math.round((42 + 36 * curve) * slow * 10) / 10 : 0);
  }
}
