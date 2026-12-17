import type { Pool } from '../types';

/**
 * Hotel pools, entered by hand.
 * Day-pass sessions take part in the ranking like any other session.
 */
export const hotelDayPassPools: Pool[] = [
  {
    id: 'nikko',
    name: 'Hotel Nikko San Francisco',
    lat: 37.7864,
    lng: -122.4102,
    venue: 'Hotel day pass',
    access: 'Day pass · ResortPass',
    day: 'Saturday',
    start: 12,
    end: 16,
    price: '$25 day pass',
    numericPrice: 25,
    address: '222 Mason St, near Union Square',
    badges: ['Heated', '15 m pool', 'Lap friendly'],
    status: 'Verified',
    verified: 'Oct 09, 2026',
    personas: ['Recreational swimmer', 'Parent'],
    note: 'Indoor pool · Day access listed',
  },
  {
    id: 'nikko-weekday',
    name: 'Hotel Nikko San Francisco',
    lat: 37.7864,
    lng: -122.4102,
    venue: 'Hotel day pass',
    access: 'Day pass · ResortPass',
    day: 'Wednesday',
    start: 10,
    end: 16,
    price: '$25 day pass',
    numericPrice: 25,
    address: '222 Mason St, near Union Square',
    badges: ['Heated', '15 m pool', 'Lap friendly'],
    status: 'Verified',
    verified: 'Oct 09, 2026',
    personas: ['Recreational swimmer'],
  },
];

/**
 * Hotel pools that only room guests can use. They are never ranked against
 * public sessions; the app lists them separately by distance.
 */
export const guestPools = [
  { id: 'four-seasons', name: 'Four Seasons Hotel San Francisco', address: '757 Market St, indoor 75 yd pool', note: 'Guests only, call to ask about day access.', lat: 37.7866, lng: -122.4041, time: 'Guest hours vary', price: 'Room guests only', badge: 'Indoor · 75 yd pool' },
  { id: 'palace', name: 'Palace Hotel', address: '2 New Montgomery St, historic indoor pool', note: 'Guests only, call to ask about day access.', lat: 37.7880, lng: -122.4010, time: 'Guest hours vary', price: 'Room guests only', badge: 'Indoor · Historic pool' },
  { id: 'st-regis', name: 'The St. Regis San Francisco', address: '125 Third St, indoor pool', note: 'Guests only, call to ask about day access.', lat: 37.7853, lng: -122.4014, time: 'Guest hours vary', price: 'Room guests only', badge: 'Indoor pool' },
  { id: 'drisco', name: 'Hotel Drisco', address: '2901 Pacific Ave, guest access via YMCA', note: 'Guests only · YMCA access; call to confirm.', lat: 37.7927, lng: -122.4473, time: 'YMCA hours vary', price: 'Room guests only', badge: 'YMCA access' },
];

export type GuestPool = (typeof guestPools)[number];
