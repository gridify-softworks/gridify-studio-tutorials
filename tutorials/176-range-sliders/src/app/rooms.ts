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
