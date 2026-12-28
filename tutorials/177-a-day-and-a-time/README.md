# 177 – A day and a time

This tutorial books meeting rooms for a day and a time: a calendar on the page (`grd-calendar`), the start in the columns of a time panel (`grd-time-panel`) and the end on an analog clock (`grd-clock`). You will learn how to:

- put a calendar on a page and bind its day both ways, as an ISO date (`[(value)]`);
- keep days out of reach: limits and a rule of your own (`min`, `max`, `disabledDates`);
- begin the week on Monday and number the weeks (`firstDayOfWeek`, `showWeekNumbers`);
- go on to the next field when a day is chosen, and follow the month that is shown (`(picked)`, `(monthChanged)`);
- choose a time in columns, in quarters of an hour between limits (`grd-time-panel`, `minuteStep`, `min`, `max`);
- choose a time on a clock and know when the choice is complete (`grd-clock`, `[(phase)]`, `(completed)`);
- show the time of the computer on a clock that only shows it (`displayOnly`).

The pickers of 152 are made of these parts: a date picker opens this calendar in a popup, a time picker the columns or the clock. The tutorial is the meeting rooms of 176, booked for a day.

```
npm run tutorial 177
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30177 and choose a Friday in the calendar.

## Step by step

The application of 176 (or one made by `npm run tutorial:eject 176 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, the rooms with their days in `src/app/rooms.ts`, and a new `src/app/app.ts`.

### Step 1: the rooms and the days

`src/app/rooms.ts` holds the rooms of 176. Their meetings are held on every working day now, two rooms are taken all day on one day of the week, and the building is closed at the weekend and on some holidays. The calendar gives a day as an ISO date (`2026-12-15`), and the time panel and the clock give a time as an ISO time (`09:30`): the functions at the end turn them into the date of the library and into hours, for the arithmetic.

```ts
import { grdAddDays, type GrdDate, grdFormatIsoDate, grdWeekday } from '@gridify/studio';

/** A meeting room: where it is, how many people it seats, and when it is taken. */
export interface MeetingRoom {
  /** The name on its door. */
  name: string;
  /** The floor it is on; 0 is the ground floor. */
  floor: number;
  /** How many people it seats. */
  seats: number;
  /** The meetings held in it on every working day, each from an hour to an hour (9.5 is 9:30). */
  taken: [number, number][];
  /** The days of the week when it is taken all day (0 is Sunday, 1 Monday, 5 Friday). */
  takenAllDay?: number[];
}

/** A meeting booked in this application: the room, the day (an ISO date) and the time. */
export interface Booking {
  room: string;
  day: string;
  from: number;
  to: number;
}

/** The meeting rooms of 176, with the meetings held in them on every working day. */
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
  // The board meets in Madrid every Friday, and Seville holds a course every Monday.
  { name: 'Madrid', floor: 4, seats: 16, taken: [[13, 17]], takenAllDay: [5] },
  { name: 'Seville', floor: 5, seats: 20, taken: [[7, 12]], takenAllDay: [1] },
  { name: 'Rome', floor: 6, seats: 8, taken: [[14, 16]] },
];

/** The holidays when the building is closed, as month and day: New Year's Day, Christmas and New Year's Eve. */
export const HOLIDAYS = ['01-01', '12-24', '12-25', '12-26', '12-31'];

/** An ISO date (2026-12-15) as the date of the library, for its date functions. */
export function dateOf(iso: string): GrdDate {
  return {
    year: Number(iso.slice(0, 4)),
    month: Number(iso.slice(5, 7)),
    day: Number(iso.slice(8, 10)),
  };
}

/** Whether the building is closed on a day: a Saturday, a Sunday or a holiday. */
export function isClosed(iso: string): boolean {
  return [0, 6].includes(grdWeekday(dateOf(iso))) || HOLIDAYS.includes(iso.slice(5));
}

/** The first day from this one on when the building is open, as an ISO date. */
export function openDayFrom(date: GrdDate): string {
  let day = date;
  while (isClosed(grdFormatIsoDate(day))) day = grdAddDays(day, 1);
  return grdFormatIsoDate(day);
}

/** An ISO time as an hour: 09:30 is 9.5. */
export function hourOf(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours + minutes / 60;
}

/** An hour as an ISO time: 9.5 is 09:30. */
export function timeOf(hour: number): string {
  const minutes = Math.round(hour * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/** An hour of the day as a text: 9.5 is 9:30. */
export function timeText(hour: number): string {
  const minutes = Math.round(hour * 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

/**
 * The meetings in a room on a day: those of every working day and those booked here. A day when
 * the room is taken all day is one meeting from 0:00 to 24:00.
 */
export function meetingsOf(
  room: MeetingRoom,
  day: string,
  bookings: Booking[],
): [number, number][] {
  if (room.takenAllDay?.includes(grdWeekday(dateOf(day)))) return [[0, 24]];
  const booked = bookings.filter((booking) => booking.room === room.name && booking.day === day);
  return [...room.taken, ...booked.map((booking): [number, number] => [booking.from, booking.to])];
}

/** Whether a room is free on a day the whole time: no meeting overlaps it (one that ends at 10:00 leaves the room free from 10:00). */
export function isFree(
  room: MeetingRoom,
  day: string,
  [from, to]: [number, number],
  bookings: Booking[],
): boolean {
  return meetingsOf(room, day, bookings).every(([start, end]) => end <= from || start >= to);
}
```

- **`takenAllDay`**: the board meets in Madrid every Friday, and a course fills Seville every Monday. `meetingsOf` makes such a day one meeting from 0:00 to 24:00.
- **`isClosed`** is the rule of the closed days: Saturday, Sunday (`grdWeekday` of the library, 0 is Sunday) and the holidays. `dateOf` turns the ISO text into the date of the library.
- **`openDayFrom`** finds the first day when the building is open: the first day that can be booked.
- **`hourOf` and `timeOf`** turn an ISO time into an hour (`09:30` is `9.5`) and back; `timeText` writes an hour as 176 does.
- **`isFree`** now looks at a day, and at the bookings made here as well.

### Step 2: a calendar on the page

`src/app/app.ts` puts the calendar in the group box _Day_:

<!-- prettier-ignore -->
```html
<!--
  From the first open day after today for eight weeks, never on a closed day; the week
  begins on Monday, and every row has the number of its week.
-->
<grd-calendar
  [(value)]="day"
  [min]="first"
  [max]="last"
  [disabledDates]="closed"
  [firstDayOfWeek]="1"
  showWeekNumbers
  [showToday]="false"
  (picked)="startPanel().focus()"
  (monthChanged)="month.set($event)"
/>
```

```ts
/** The first day that can be booked: the first open day after today. */
protected readonly first = openDayFrom(grdAddDays(grdTodayDate(), 1));
/** The last day that can be booked: eight weeks from today. */
protected readonly last = grdFormatIsoDate(grdAddDays(grdTodayDate(), 56));
/** The days when the building is closed: the calendar greys them out. */
protected readonly closed = isClosed;

/** The day of the meeting, as an ISO date (2026-12-15). */
protected readonly day = signal(this.first);
```

- **`[(value)]`** binds the chosen day both ways to a signal: an ISO date, as a server and a form keep it. The calendar shows the month of that day.
- **`min` and `max`**: a booking can be made from the first open day after today for eight weeks (`grdAddDays`, `grdFormatIsoDate`). The days outside are greyed out, and the arrows of the calendar stop at the limits.
- **`disabledDates`** takes a function of an ISO date: `isClosed` greys out the weekends and the holidays, and they cannot be chosen. The keys still pass over them.
- **`firstDayOfWeek`**: 1 begins the week on Monday (0 is Sunday). Without it the week begins as it does in the language of the application: on Sunday in English.
- **`showWeekNumbers`** writes the ISO number of the week before every row.
- **`[showToday]="false"`** takes away the button _Today_: today cannot be booked here.

### Step 3: what the calendar tells

`[(value)]` changes when the user chooses another day. Two outputs tell more:

- **`(picked)`** comes for every choice, a click or Enter, also of the day that is chosen already. Here it puts the focus on the start, so that the keyboard goes on to the next field. The calendar leaves the focus where the handler put it (without a handler it keeps the focus on the chosen day). `startPanel` is the time panel of the template, found by `viewChild`:

```ts
protected readonly startPanel = viewChild.required(GrdTimePanel);
```

- **`(monthChanged)`** tells the month that is shown, such as `2026-12`, whenever the arrows of the calendar or a chosen day change it. A real application loads what it shows for that month from its server; here a computed signal counts the bookings in it, for the line under the calendar:

```ts
/** The month that the calendar shows, and the bookings in it. */
protected readonly monthText = computed(() => {
  const month = this.month();
  const count = this.bookings().filter((booking) => booking.day.startsWith(month)).length;
  const name = monthFormat.format(new Date(`${month}-01T00:00`));
  return `${name}: ${count === 1 ? '1 booking' : `${count} bookings`} of yours.`;
});
```

### Step 4: the start in columns

The time panel shows a time in columns to click: the hours and the minutes.

<!-- prettier-ignore -->
```html
<grd-time-panel
  [value]="start()"
  (valueChange)="setStart($event)"
  min="07:00"
  max="18:00"
  [minuteStep]="15"
  [showNow]="false"
  ariaLabel="Start"
/>
```

- **`min` and `max`** grey out the hours and the minutes that no time between 7:00 and 18:00 can come from: after 18 the minutes 15, 30 and 45 are greyed out.
- **`minuteStep`**: the minutes come in quarters of an hour, 00, 15, 30 and 45.
- **`[showNow]="false"`** takes away the button _Now_: the time of the computer is no start for a meeting on another day.
- **`[value]` and `(valueChange)`** in place of `[(value)]`: the start goes into `setStart`, which also moves the end when it would be less than half an hour after the start.

```ts
/** A new start. The end goes with it when it would be less than half an hour after the start. */
protected setStart(time: string): void {
  this.start.set(time);
  const start = hourOf(time);
  if (hourOf(this.end()) < start + 0.5) this.end.set(timeOf(Math.min(start + 1, 19)));
}
```

### Step 5: the end on a clock

The clock chooses a time on a dial, as a phone sets an alarm: the hours first (12 to 23 outside, 0 to 11 inside), then the minutes.

<!-- prettier-ignore -->
```html
<grd-clock
  [(value)]="end"
  [(phase)]="endPhase"
  [min]="earliestEnd()"
  max="19:00"
  [minuteStep]="15"
  [showNow]="false"
  ariaLabel="End"
  (completed)="ended()"
/>
```

```ts
/** The earliest end: half an hour after the start. */
protected readonly earliestEnd = computed(() => timeOf(hourOf(this.start()) + 0.5));
```

```ts
/** The end is chosen: the clock shows the hours again, and the focus goes on to the first room. */
protected ended(): void {
  this.endPhase.set('hour');
  this.bookButtons()[0]?.focus();
}
```

- **`[min]`** is a computed signal, half an hour after the start: the numbers that no later time can come from are greyed out.
- **`[(phase)]`** is the dial that is shown, `hour` or `minute`, both ways: a click on the digits at the top shows a dial too.
- **`(completed)`** comes when the last dial is chosen, here the minutes. `ended()` shows the hours again for the next change, and puts the focus on the first _Book_: the next step. `bookButtons` are the buttons of the list, found by `viewChildren`. (`(picked)` would come for every dial.)

### Step 6: a clock that only shows the time

<!-- prettier-ignore -->
```html
<grd-clock class="now" displayOnly ariaLabel="The time now" />
```

```css
.now {
  flex: none;
  --grd-clock-size: 88px;
  --grd-clock-digits: 1.25rem;
}
```

**`displayOnly`** makes the clock a widget that chooses nothing. Without a `value` it shows the time of the computer and ticks; with one it would show that time and stand still. The style makes it small: `--grd-clock-size` is the width of the dial, and `--grd-clock-digits` the size of the digits.

### Step 7: the free rooms and a booking

The list is a computed signal of the day, the start, the end and the bookings, as in 176:

```ts
/** The rooms that are free on the day the whole time. */
protected readonly free = computed(() => {
  const time: [number, number] = [hourOf(this.start()), hourOf(this.end())];
  return ROOMS.filter((room) => isFree(room, this.day(), time, this.bookings()));
});
```

_Book_ adds a booking, and the room drops out of the list at once, because `free` reads the bookings too:

```ts
/** Books a room for the day and the time. */
protected book(room: MeetingRoom): void {
  const booking = {
    room: room.name,
    day: this.day(),
    from: hourOf(this.start()),
    to: hourOf(this.end()),
  };
  this.bookings.update((all) =>
    [...all, booking].sort((a, b) => a.day.localeCompare(b.day) || a.from - b.from),
  );
  this.said.set(
    `${room.name} is booked for ${this.dayText(booking.day)}, ` +
      `${timeText(booking.from)}–${timeText(booking.to)}.`,
  );
}
```

### Step 8: run it

```
npm run tutorial 177
```

## Try it

1. **Choose a Friday.** Madrid drops out of the free rooms: the board meets in it all day. The focus goes on to the start, on the hour 09.
2. **Look at the greyed days.** Today and the days before it, the weekends, Christmas, New Year's Eve and the days after eight weeks cannot be chosen: a click on them does nothing.
3. **Choose 13 in the hours of _Start_.** The end goes along to 14:00, because it would be less than half an hour after the start.
4. **On the clock, choose 15, and then 30.** The dial of the hours, then the dial of the minutes: after the minutes the clock shows the hours again, and the focus is on the first _Book_.
5. **Press Enter.** The room is booked: the line under _Your bookings_ says so, the line under the calendar counts it, and the room drops out of the free rooms.
6. **Show the next month** with the arrow of the calendar. The line under it names that month, with none of your bookings.
7. **Use the keys.** Tab goes to the chosen day of the calendar: the arrows move a day or a week (over the greyed days too), Page Down a month, and Enter chooses and goes on to the start. In the columns Up and Down move, and digits jump (`1` `6` to 16); on the clock the arrows move the hand and Enter chooses.
8. **Switch the theme to IDE Dark and the density to Spacious** in the header. The calendar, the columns and the clocks take the colors of the theme and the size of the controls.

## The code

`src/app/app.ts`:

```ts
import { Component, computed, signal, viewChild, viewChildren } from '@angular/core';
import {
  grdAddDays,
  GrdAppHeader,
  GrdButton,
  GrdCalendar,
  GrdClock,
  type GrdClockPhase,
  grdFormatIsoDate,
  GrdGroupBox,
  GrdTimePanel,
  grdTodayDate,
} from '@gridify/studio';
import {
  type Booking,
  hourOf,
  isClosed,
  isFree,
  type MeetingRoom,
  meetingsOf,
  openDayFrom,
  ROOMS,
  timeOf,
  timeText,
} from './rooms';

/** A day as a text: Tuesday, December 15. */
const dayFormat = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' });
/** A month as a text: December 2026. */
const monthFormat = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdCalendar, GrdClock, GrdGroupBox, GrdTimePanel],
  template: `
    <grd-app-header
      productName="Meeting rooms"
      subtitle="a day and a time"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <div class="intro">
          <p>
            Book a meeting room: choose the day in the calendar, the start in the columns and the
            end on the clock, then a room. The building is closed at the weekend and on holidays,
            and a room can be booked from tomorrow for eight weeks.
          </p>
          <!-- A clock that only shows the time of the computer, and ticks. -->
          <grd-clock class="now" displayOnly ariaLabel="The time now" />
        </div>

        <div class="columns">
          <grd-group-box heading="Day" icon="grd:calendar">
            <!--
              From the first open day after today for eight weeks, never on a closed day; the week
              begins on Monday, and every row has the number of its week.
            -->
            <grd-calendar
              [(value)]="day"
              [min]="first"
              [max]="last"
              [disabledDates]="closed"
              [firstDayOfWeek]="1"
              showWeekNumbers
              [showToday]="false"
              (picked)="startPanel().focus()"
              (monthChanged)="month.set($event)"
            />
            <p class="note">{{ monthText() }}</p>
          </grd-group-box>

          <grd-group-box heading="Time" icon="grd:clock">
            <div class="times">
              <div class="part">
                <span class="caption">Start</span>
                <!-- The start in columns: from 7:00 to 18:00, in quarters of an hour. -->
                <grd-time-panel
                  [value]="start()"
                  (valueChange)="setStart($event)"
                  min="07:00"
                  max="18:00"
                  [minuteStep]="15"
                  [showNow]="false"
                  ariaLabel="Start"
                />
              </div>
              <div class="part">
                <span class="caption">End</span>
                <!-- The end on a clock: half an hour after the start at least, until 19:00. -->
                <grd-clock
                  [(value)]="end"
                  [(phase)]="endPhase"
                  [min]="earliestEnd()"
                  max="19:00"
                  [minuteStep]="15"
                  [showNow]="false"
                  ariaLabel="End"
                  (completed)="ended()"
                />
              </div>
            </div>
          </grd-group-box>

          <grd-group-box class="list" [heading]="'Free rooms: ' + free().length" icon="grd:users">
            <p class="note">{{ dayText(day()) }}, {{ start() }} to {{ end() }}</p>
            <ul class="rooms">
              @for (room of free(); track room.name) {
                <li>
                  <div>
                    <b>{{ room.name }}</b> on floor {{ room.floor }}, {{ room.seats }} seats
                    <div class="taken">{{ takenText(room) }}</div>
                  </div>
                  <grd-button #bookButton label="Book" (pressed)="book(room)" />
                </li>
              } @empty {
                <li class="none">No room is free the whole time: choose another time or day.</li>
              }
            </ul>
          </grd-group-box>
        </div>

        <grd-group-box heading="Your bookings" icon="grd:document">
          <ul class="bookings">
            @for (booking of bookings(); track $index) {
              <li>
                {{ dayText(booking.day) }}, {{ timeText(booking.from) }}–{{ timeText(booking.to) }}:
                <b>{{ booking.room }}</b>
              </li>
            } @empty {
              <li class="none">Nothing booked yet.</li>
            }
          </ul>
          <p class="said" aria-live="polite">{{ said() }}</p>
        </grd-group-box>
      </div>
    </main>
  `,
  styles: `
    /* The text, and the clock of now at its end. */
    .intro {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .now {
      flex: none;
      --grd-clock-size: 88px;
      --grd-clock-digits: 1.25rem;
    }
    /* The day, the time and the rooms side by side; one under another on a narrow screen. */
    .columns {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 16px;
    }
    .list {
      flex: 1 1 18em;
    }
    .times {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
    }
    .part {
      display: grid;
      justify-items: start;
      gap: 4px;
    }
    .caption {
      font-weight: bold;
    }
    /* The rooms one under another: the name, the floor and the seats, the meetings, and Book. */
    .rooms {
      display: grid;
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .rooms li {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .bookings {
      display: grid;
      gap: 4px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .taken,
    .none,
    .note {
      opacity: 0.75;
    }
    .note {
      margin: 8px 0;
    }
  `,
})
export class App {
  /** The first day that can be booked: the first open day after today. */
  protected readonly first = openDayFrom(grdAddDays(grdTodayDate(), 1));
  /** The last day that can be booked: eight weeks from today. */
  protected readonly last = grdFormatIsoDate(grdAddDays(grdTodayDate(), 56));
  /** The days when the building is closed: the calendar greys them out. */
  protected readonly closed = isClosed;

  /** The day of the meeting, as an ISO date (2026-12-15). */
  protected readonly day = signal(this.first);
  /** The month that the calendar shows (2026-12). */
  protected readonly month = signal(this.first.slice(0, 7));
  /** The start and the end of the meeting, as ISO times (09:30). */
  protected readonly start = signal('09:00');
  protected readonly end = signal('10:00');
  /** The dial that the clock of the end shows: the hours or the minutes. */
  protected readonly endPhase = signal<GrdClockPhase>('hour');
  /** The meetings booked here, in the order of their days and times. */
  protected readonly bookings = signal<Booking[]>([]);
  /** What was booked last. */
  protected readonly said = signal('');

  protected readonly startPanel = viewChild.required(GrdTimePanel);
  /** The Book buttons of the free rooms. */
  private readonly bookButtons = viewChildren<GrdButton>('bookButton');

  /** The earliest end: half an hour after the start. */
  protected readonly earliestEnd = computed(() => timeOf(hourOf(this.start()) + 0.5));

  /** The rooms that are free on the day the whole time. */
  protected readonly free = computed(() => {
    const time: [number, number] = [hourOf(this.start()), hourOf(this.end())];
    return ROOMS.filter((room) => isFree(room, this.day(), time, this.bookings()));
  });

  /** The month that the calendar shows, and the bookings in it. */
  protected readonly monthText = computed(() => {
    const month = this.month();
    const count = this.bookings().filter((booking) => booking.day.startsWith(month)).length;
    const name = monthFormat.format(new Date(`${month}-01T00:00`));
    return `${name}: ${count === 1 ? '1 booking' : `${count} bookings`} of yours.`;
  });

  protected readonly timeText = timeText;

  /** A day as a text: Tuesday, December 15. */
  protected dayText(day: string): string {
    return dayFormat.format(new Date(`${day}T00:00`));
  }

  /** The meetings of a room on the day as a text. */
  protected takenText(room: MeetingRoom): string {
    const meetings = meetingsOf(room, this.day(), this.bookings())
      .sort(([a], [b]) => a - b)
      .map(([start, end]) => `${timeText(start)}–${timeText(end)}`);
    return meetings.length ? `taken ${meetings.join(', ')}` : 'free all day';
  }

  /** A new start. The end goes with it when it would be less than half an hour after the start. */
  protected setStart(time: string): void {
    this.start.set(time);
    const start = hourOf(time);
    if (hourOf(this.end()) < start + 0.5) this.end.set(timeOf(Math.min(start + 1, 19)));
  }

  /** The end is chosen: the clock shows the hours again, and the focus goes on to the first room. */
  protected ended(): void {
    this.endPhase.set('hour');
    this.bookButtons()[0]?.focus();
  }

  /** Books a room for the day and the time. */
  protected book(room: MeetingRoom): void {
    const booking = {
      room: room.name,
      day: this.day(),
      from: hourOf(this.start()),
      to: hourOf(this.end()),
    };
    this.bookings.update((all) =>
      [...all, booking].sort((a, b) => a.day.localeCompare(b.day) || a.from - b.from),
    );
    this.said.set(
      `${room.name} is booked for ${this.dayText(booking.day)}, ` +
        `${timeText(booking.from)}–${timeText(booking.to)}.`,
    );
  }
}
```

## How it fits together

- **Texts, not `Date` objects.** The calendar gives and takes `2026-12-15`, the time panel and the clock `09:30`: texts that a signal, a form and a server keep as they are, and that no time zone can move. The calendar has no `Date` arithmetic inside, so a month, a leap year or a change of the clock never shifts a day.
- **The parts of the pickers.** A date picker of 152 opens this calendar in a popup, a time picker the columns of the time panel, and a time picker with `analog` the clock. On a page they work alone, with the same inputs.
- **What the code sets is shown.** `setStart` writes the end, and the clock shows it; only the choices of the user come back through `[(value)]`, `(picked)` and `(completed)`.

## What you get without writing any of it

- **The keys**: in the calendar the arrows, Home and End, Page Up and Page Down (with Shift a year), Enter, and the title that goes up to the months and the years; in the columns the arrows and the digits; on the clock the arrows, Home, End and Enter. Of the days only one is a stop for Tab, and of every column one item: the arrows do the rest.
- **A screen reader** hears every day with its full date, today as today, the greyed days as unavailable, and the dial as a slider with its time.
- **The language**: the names of the days and the months, and the digits, in the language of the application; a right-to-left language turns the arrows round.
- **The theme and the density**, as in 150.

## More

- **Another language**: `locale="de"` writes the names in German and begins the week on Monday by itself.
- **Clear and Today**: `clearable` adds a button that empties the day, and `showToday` (on by default) one that chooses today.
- **Seconds**: `seconds` and `secondStep` on the time panel and the clock.
- **Alarms**: a `displayOnly` clock takes `[alarms]` (a time and a name each) and tells `(alarm)` every day at that time.
- **In a field**: `grd-date-picker`, `grd-time-picker` (with `analog` for the clock) and `grd-date-time-picker` of 152 put these parts into a popup of a field.

## Build it from 176

The quick way: `npm run tutorial:eject 177 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 176, or eject 176.
2. Replace `src/app/rooms.ts` and `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
