# 176 – Range sliders

This tutorial shows a search of meeting rooms with range sliders (`grd-range-slider`): the time of a meeting, the size of a room and the floors it may be on, over a list of the rooms that are free the whole time. You will learn how to:

- choose a range of numbers with two thumbs, two-way into a signal of a pair (`[(value)]`, `GrdSliderRange`, `min`, `max`);
- write the range after the track, as numbers or as a text of your own (`showValue`, `valueText`);
- move in half hours and keep the thumbs an hour apart (`step`, `minDistance`);
- draw a scale under the track, with ticks and numbers (`majorTicks`, `minorTicks`, `tickLabels`);
- stand a range upright, the lowest value at the bottom (`orientation="vertical"`);
- name the two thumbs for a screen reader (`fromLabel`, `toLabel`);
- filter a list at every step of a thumb, and save only once a change ends (`(valueCommitted)`).

A range slider is the slider of 152 with two thumbs. The tutorial is the application of 150 with another page.

```
npm run tutorial 176
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30176 and drag the right thumb of _Time_.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts` and the rooms in `src/app/rooms.ts`.

### Step 1: the rooms

`src/app/rooms.ts` holds the meeting rooms of a building: the floor, the seats and the meetings booked in each today, from an hour to an hour (`9.5` is 9:30). `isFree` tells whether a room is free the whole time, and `timeText` writes an hour as a time of the day.

```ts
import type { GrdSliderRange } from '@gridify/studio';

/** A meeting room: where it is, how many people it seats, and when it is taken today. */
export interface MeetingRoom {
  /** The name on its door. */
  name: string;
  /** The floor it is on; 0 is the ground floor. */
  floor: number;
  /** How many people it seats. */
  seats: number;
  /** The meetings booked in it today, each from an hour to an hour (9.5 is 9:30). */
  taken: [number, number][];
}

/** The meeting rooms of the building, with the meetings booked in them today. */
// prettier-ignore
export const ROOMS: MeetingRoom[] = [
  { name: 'Lisbon', floor: 0, seats: 12, taken: [[9, 11], [14, 15.5]] },
  { name: 'Porto', floor: 0, seats: 4, taken: [[8, 9]] },
  { name: 'Oslo', floor: 1, seats: 6, taken: [[11.5, 13], [16, 17]] },
  { name: 'Bergen', floor: 1, seats: 2, taken: [] },
  { name: 'Vienna', floor: 2, seats: 8, taken: [[9.5, 10.5], [15, 17]] },
  { name: 'Graz', floor: 2, seats: 4, taken: [[11, 12.5]] },
  { name: 'Prague', floor: 3, seats: 10, taken: [[8, 10], [16, 18]] },
  { name: 'Brno', floor: 3, seats: 6, taken: [[12, 13.5]] },
  { name: 'Madrid', floor: 4, seats: 16, taken: [[13, 17]] },
  { name: 'Seville', floor: 5, seats: 20, taken: [[7, 12]] },
  { name: 'Rome', floor: 6, seats: 8, taken: [[14, 16]] },
];

/** An hour of the day as a text: 9.5 is 9:30. */
export function timeText(hour: number): string {
  const minutes = Math.round(hour * 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

/** Whether a room is free the whole time: no meeting in it overlaps the time (one that ends at 10:00 leaves the room free from 10:00). */
export function isFree(room: MeetingRoom, [from, to]: GrdSliderRange): boolean {
  return room.taken.every(([start, end]) => end <= from || start >= to);
}
```

### Step 2: a range

A range slider holds a pair, `[from, to]` (`GrdSliderRange`), inside `min` and `max`, the first never above the second; `[(value)]` binds it to a signal both ways. `label` stands before the track and names the range, and `showValue` writes the range after the track as numbers in the language of the application (`2 – 20`). `majorTicks="2"` draws a tick at every second seat, with its number under it.

```ts
/** The search at the start and after Reset: from 9:00 to 11:00, any size, every floor. */
const START: Record<'when' | 'seats' | 'floors', GrdSliderRange> = {
  when: [9, 11],
  seats: [2, 20],
  floors: [0, 6],
};

protected readonly seats = signal(START.seats);
```

```html
<grd-range-slider
  label="Seats"
  min="2"
  max="20"
  majorTicks="2"
  showValue
  [(value)]="seats"
  (valueCommitted)="save()"
/>
```

The pointer takes the thumb that is nearer to it: a press on the track moves that thumb there, and a drag goes on with it. The thumbs can meet (exactly 6 seats), but never cross.

### Step 3: a time

The time of a meeting runs from 7:00 to 19:00 in half hours: the values are hours (`min="7"`, `max="19"`, `step="0.5"`), and `minDistance="1"` keeps the thumbs an hour apart at least: a thumb stops there instead of coming nearer. `valueText` writes a value as your function says, `9:30` rather than `9.5`, after the track and for a screen reader, and `fromLabel` and `toLabel` name the thumbs for a screen reader (without them _From_ and _To_). Under the track there is a tick at every half hour (`minorTicks`), a longer one at every hour (`majorTicks`) and a number at every second hour (`tickLabels`).

```html
<grd-range-slider
  label="Time"
  min="7"
  max="19"
  step="0.5"
  minDistance="1"
  majorTicks="1"
  minorTicks="0.5"
  tickLabels="2"
  showValue
  [valueText]="time"
  fromLabel="Start"
  toLabel="End"
  [(value)]="when"
  (valueCommitted)="save()"
/>
```

```ts
/** The text of a time on the track: 9:30 rather than 9.5. */
protected readonly time = timeText;
```

The numbers of the scale are numbers in the language of the application (`7`, `9`, `11`); `valueText` is the text of the two values.

### Step 4: upright

`orientation="vertical"` stands the track upright, the lowest value at the bottom, which suits the floors of a building. The label stands above the track, the range under it and the scale beside it, and the arrow up raises the thumb that has the focus.

```html
<grd-range-slider
  class="floors"
  orientation="vertical"
  label="Floors"
  min="0"
  max="6"
  majorTicks="1"
  showValue
  fromLabel="Lowest floor"
  toLabel="Highest floor"
  [(value)]="floors"
  (valueCommitted)="save()"
/>
```

The length of a track is a token: `--grd-slider-width` of one across and `--grd-slider-length` of an upright one, both 10em in the library. The page makes them longer.

```css
.across {
  --grd-slider-width: 20em;
}
.floors {
  --grd-slider-length: 9em;
}
```

### Step 5: the rooms that fit

The list is a `computed` of the three signals, so it follows every step of a thumb, all through a drag. The template writes it with `@for (room of free(); track room.name)`, and its `@empty` says when no room is free; the heading of its group box counts the rooms (`'Free rooms: ' + free().length`).

```ts
protected readonly free = computed(() => {
  const [fewest, most] = this.seats();
  const [lowest, highest] = this.floors();
  return ROOMS.filter(
    (room) =>
      isFree(room, this.when()) &&
      room.seats >= fewest &&
      room.seats <= most &&
      room.floor >= lowest &&
      room.floor <= highest,
  );
});
```

### Step 6: the end of a change

The value changes all through a drag, and the signal with it. `(valueCommitted)` tells the pair once, when the pointer lets go or after a key: the moment to save the search, or to ask a server. The three ranges call the same `save()`, which reads all three signals; `$event` would be the pair of the range that changed.

```ts
protected save(): void {
  const [from, to] = this.when();
  const [fewest, most] = this.seats();
  const [lowest, highest] = this.floors();
  this.saved.set(
    `Saved ${timeText(from)}–${timeText(to)}, ${fewest}–${most} seats, floors ${lowest}–${highest}` +
      ` at ${new Date().toLocaleTimeString()}.`,
  );
}
```

_Reset_ puts the signals back. `(valueCommitted)` tells only what the user does, not a value that the code sets, so `reset()` saves by itself.

```ts
protected reset(): void {
  this.when.set(START.when);
  this.seats.set(START.seats);
  this.floors.set(START.floors);
  this.save();
}
```

### Step 7: run it

```
npm run tutorial 176
```

## Try it

1. **Drag the right thumb of _Time_** to 13:00. The list follows at every step: Graz, Oslo and Brno drop out as the end of the meeting reaches their meetings. The line at the bottom says _Saved 9:00–13:00, …_ only when you let go.
2. **Drag the left thumb of _Time_ to the right one.** It stops an hour before it, at 12:00: a meeting takes an hour at least.
3. **Use the keys.** The thumb that you dragged has the focus: Right and Up move it half an hour later, Left and Down half an hour earlier, Home takes it to 7:00 and End as far as it can go, an hour before the other thumb. Tab goes to the other thumb. Every key saves at once.
4. **Press _Reset_, then press on the track of _Seats_** near 10. The left thumb, the nearer one, jumps there, and only Madrid is left. Drag the left thumb back to 6 and the right one down onto it: the thumbs meet, and the list is Oslo and Brno, the rooms for exactly 6 people.
5. **Press _Reset_ and drag the top thumb of _Floors_ down** to 3. Madrid (floor 4) and Rome (floor 6) drop out. Press the arrow up: the thumb goes up to 4, and Madrid comes back.
6. **Make the meeting take the whole day**, from 7:00 to 19:00. Only Bergen is free; move the left thumb of _Seats_ to 4, and the list says that no room is.
7. **Switch the theme to IDE Dark and the density to Spacious** in the header. The ranges take the colors of the theme, and their rows the height of the controls.

## The code

`src/app/app.ts`:

```ts
import { Component, computed, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdButton,
  GrdGroupBox,
  GrdRangeSlider,
  type GrdSliderRange,
} from '@gridify/studio';
import { isFree, type MeetingRoom, ROOMS, timeText } from './rooms';

/** The search at the start and after Reset: from 9:00 to 11:00, any size, every floor. */
const START: Record<'when' | 'seats' | 'floors', GrdSliderRange> = {
  when: [9, 11],
  seats: [2, 20],
  floors: [0, 6],
};

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdGroupBox, GrdRangeSlider],
  template: `
    <grd-app-header
      productName="Meeting rooms"
      subtitle="range sliders"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          Find a meeting room for today: when the meeting is, how many seats the room should have
          and on which floors it may be (0 is the ground floor). Drag a thumb, or click it and use
          the arrow keys; the list shows the rooms that are free the whole time.
        </p>

        <div class="columns">
          <grd-group-box heading="Search" icon="grd:clock">
            <div class="search">
              <div class="across">
                <!-- When: 7:00 to 19:00 in half hours, at least an hour, a scale, the times as text. -->
                <grd-range-slider
                  label="Time"
                  min="7"
                  max="19"
                  step="0.5"
                  minDistance="1"
                  majorTicks="1"
                  minorTicks="0.5"
                  tickLabels="2"
                  showValue
                  [valueText]="time"
                  fromLabel="Start"
                  toLabel="End"
                  [(value)]="when"
                  (valueCommitted)="save()"
                />

                <!-- How big: from the fewest seats to the most. -->
                <grd-range-slider
                  label="Seats"
                  min="2"
                  max="20"
                  majorTicks="2"
                  showValue
                  [(value)]="seats"
                  (valueCommitted)="save()"
                />
              </div>

              <!-- Where: the floors of the building, upright, the ground floor at the bottom. -->
              <grd-range-slider
                class="floors"
                orientation="vertical"
                label="Floors"
                min="0"
                max="6"
                majorTicks="1"
                showValue
                fromLabel="Lowest floor"
                toLabel="Highest floor"
                [(value)]="floors"
                (valueCommitted)="save()"
              />
            </div>
          </grd-group-box>

          <grd-group-box class="list" [heading]="'Free rooms: ' + free().length" icon="grd:users">
            <ul class="rooms">
              @for (room of free(); track room.name) {
                <li>
                  <b>{{ room.name }}</b> on floor {{ room.floor }}, {{ room.seats }} seats
                  <div class="taken">{{ takenText(room) }}</div>
                </li>
              } @empty {
                <li class="none">
                  No room is free the whole time: make the meeting shorter, or take fewer seats or
                  more floors.
                </li>
              }
            </ul>
          </grd-group-box>
        </div>

        <div class="actions">
          <grd-button label="Reset" (pressed)="reset()" />
          <span class="saved">{{ saved() }}</span>
        </div>
      </div>
    </main>
  `,
  styles: `
    /* The search, and the rooms in the rest of the line; the rooms under the search on a narrow screen. */
    .columns {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 16px;
    }
    .list {
      flex: 1 1 22em;
    }
    /* The time and the seats one under the other, the floors beside them. */
    .search {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 16px 32px;
    }
    .across {
      display: grid;
      justify-items: start;
      gap: 16px;
      /* A longer track than the 10em of the library: its length is a token. */
      --grd-slider-width: 20em;
    }
    .floors {
      --grd-slider-length: 9em;
    }
    /* The rooms one under another: the name, the floor and the seats, and the meetings under them. */
    .rooms {
      display: grid;
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .taken,
    .none {
      opacity: 0.75;
    }
    .saved {
      font-family: var(--grd-font-mono);
    }
  `,
})
export class App {
  /** The time of the meeting: from an hour to an hour (9.5 is 9:30). */
  protected readonly when = signal(START.when);
  /** The size of the room: from the fewest seats to the most. */
  protected readonly seats = signal(START.seats);
  /** The floors the room may be on: from the lowest to the highest. */
  protected readonly floors = signal(START.floors);

  /** The text of a time on the track: 9:30 rather than 9.5. */
  protected readonly time = timeText;

  /** The rooms that are free the whole time, with their seats and their floor in the ranges. They follow every step of a thumb. */
  protected readonly free = computed(() => {
    const [fewest, most] = this.seats();
    const [lowest, highest] = this.floors();
    return ROOMS.filter(
      (room) =>
        isFree(room, this.when()) &&
        room.seats >= fewest &&
        room.seats <= most &&
        room.floor >= lowest &&
        room.floor <= highest,
    );
  });

  /** What the last save sent: a range tells its value once, at the end of a change. */
  protected readonly saved = signal('Nothing saved yet.');

  /** The meetings of a room as a text. */
  protected takenText(room: MeetingRoom): string {
    const meetings = room.taken.map(([start, end]) => `${timeText(start)}–${timeText(end)}`);
    return meetings.length ? `taken ${meetings.join(', ')}` : 'free all day';
  }

  /** Saves the search, as if to a server (to offer it again next time): once a change ends, not at every step of a drag. */
  protected save(): void {
    const [from, to] = this.when();
    const [fewest, most] = this.seats();
    const [lowest, highest] = this.floors();
    this.saved.set(
      `Saved ${timeText(from)}–${timeText(to)}, ${fewest}–${most} seats, floors ${lowest}–${highest}` +
        ` at ${new Date().toLocaleTimeString()}.`,
    );
  }

  /** Puts the search back to the start. A value set by the code is not told by valueCommitted, so it saves here. */
  protected reset(): void {
    this.when.set(START.when);
    this.seats.set(START.seats);
    this.floors.set(START.floors);
    this.save();
  }
}
```

`src/styles.scss`, `src/app/app.config.ts` and `src/main.ts` are the ones of 150.

## How it fits together

- **Two native sliders.** Each thumb is an `<input type="range">`, so the keys and the screen readers work on it as the browser makes them work. For a screen reader the range is a group named by its `label` (_Time_), with two sliders, _Start_ and _End_, whose values it reads as _9:00_ and _11:00_.
- **The pair stays right.** Whatever the code puts in, the range slider shows a pair on the grid of `step` inside the limits, the first not above the second (a pair the other way round is swapped), and the user can set only such pairs. The signal is not rewritten until the user moves a thumb.
- **What the code sets is not told back.** `[(value)]` writes the signal when the user moves a thumb, and `(valueCommitted)` tells the end of the change; a value that the code sets is only shown.
- **A finger works as the pointer.** A drag along the track moves a thumb; a drag across it scrolls the page.

## What you get without writing any of it

- **The keys**: the arrows, Page Up and Page Down, Home and End, on the thumb that has the focus; a disabled range is out of the order of the focus, a `readonly` one keeps its values.
- **Angular forms**: `[formControl]`, `formControlName` and `ngModel` work as with any field; the control holds the pair.
- **The scale**: the ticks, and the numbers in the language of the application, thinned out on a short track so that they do not stand over one another.
- **Right to left**: in a right-to-left language a track across runs from the right, and the numbers keep their order.
- **The theme and the density**, as in 150.

## More

- **A range in a form**: `<grd-range-slider label="Price" max="500" step="10" formControlName="price" />`. The control holds the pair; a reset form (`null`) shows the whole range, and a control made with `nonNullable: true` goes back to its first pair.
- **States**: `disabled` dims it, `readonly` lets it be focused but not moved.
- **The colors**: `variant` (`success`, `warning`, `danger`, `neutral`) colors the part between the thumbs; the tokens `--grd-slider-color`, `--grd-slider-track`, `--grd-slider-thumb` and others are in the README of the slider.
- **One value**: `grd-slider` has the same inputs with one thumb (see 152).

## Build it from 150

The quick way: `npm run tutorial:eject 176 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Add `src/app/rooms.ts` and replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
