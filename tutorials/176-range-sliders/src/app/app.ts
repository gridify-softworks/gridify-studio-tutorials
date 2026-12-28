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
