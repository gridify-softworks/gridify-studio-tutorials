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
