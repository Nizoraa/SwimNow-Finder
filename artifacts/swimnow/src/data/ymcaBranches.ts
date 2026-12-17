import type { Pool } from '../types';

/** The Y's public pool schedule page, linked from the results header. */
export const ymcaSourceUrl = 'https://www.ymcasf.org/program/group-swim-lesson/#schedule';

/**
 * Location details for the YMCA branches with pools. Session times come from
 * ./ymcaSchedule.ts (the weekly snapshot); this file only says where each branch is.
 */
export const ymcaBranchDetails: Record<string, Pick<Pool, 'lat' | 'lng' | 'address'>> = {
  'Chinatown YMCA': {
    lat: 37.7945,
    lng: -122.4069,
    address: '855 Sacramento St, San Francisco',
  },
  'Embarcadero YMCA': {
    lat: 37.7930,
    lng: -122.3930,
    address: '169 Steuart St, San Francisco',
  },
  'Stonestown Family YMCA': {
    lat: 37.7286,
    lng: -122.4767,
    address: '333 Eucalyptus Dr, San Francisco',
  },
};
