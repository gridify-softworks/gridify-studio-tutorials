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
