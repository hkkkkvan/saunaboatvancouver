// All business facts on this page come from hotvoyage.ca (checked 2026-12-06).
// Prices are for the whole private boat, in CAD, for up to 12 guests.
// Re-check https://www.hotvoyage.ca/packages/ before launch and after any price change.

const HV = 'https://www.hotvoyage.ca';

export const BOOK_URL = `${HV}/packages/`;
export const DATES_URL = `${HV}/packages/`;
export const CONTACT_URL = `${HV}/contact/`;
export const CITY_GUIDANCE_URL = 'https://vancouver.ca/parks-recreation-culture/beaches.aspx';
export const CITY_CSO_URL = 'https://vancouver.ca/home-property-development/combined-sewer-overflows.aspx';

export type Voyage = {
  id: string;
  hours: number;
  name: string;
  destination: string;
  area: string;
  price: number;
  url: string;
  blurb: string;
  featured?: boolean;
  /** approximate anchorage, [lat, lon]. Route sketch only, not for navigation */
  at: [number, number];
};

export const VOYAGES: Voyage[] = [
  { id: 'v2', hours: 2, name: '2-Hour Nordic Ritual', destination: 'Carraholly Point', area: 'Burrard Inlet', price: 1200, url: `${HV}/2-hour-sauna-boat-session/`, blurb: 'The entry voyage. Heat, plunge and back to Port Moody.', at: [49.3003, -122.916] },
  { id: 'v3', hours: 3, name: '3-Hour Coastal Route', destination: 'Admiralty Point', area: 'Burrard Inlet', price: 1800, url: `${HV}/3-hour-sauna-boat-session/`, blurb: 'One more hour on the water for more rounds and a slower pace.', featured: true, at: [49.2968, -122.896] },
  { id: 'v4', hours: 4, name: '4-Hour Jug Island Journey', destination: 'Jug Island', area: 'Mouth of Indian Arm', price: 2400, url: `${HV}/4-hour-sauna-boat-session/`, blurb: 'Into the mouth of Indian Arm with forested island views.', at: [49.3215, -122.9195] },
  { id: 'v5', hours: 5, name: '5-Hour Twin Islands Voyage', destination: 'Twin Islands', area: 'Indian Arm', price: 3000, url: `${HV}/5-hour-sauna-boat-session/`, blurb: 'An island anchorage further up the fjord.', at: [49.3385, -122.927] },
  { id: 'v6', hours: 6, name: '6-Hour Silver Falls Expedition', destination: 'Silver Falls', area: 'Indian Arm', price: 3600, url: `${HV}/6-hour-sauna-boat-session/`, blurb: 'Anchor in view of Silver Falls, reachable only by boat.', at: [49.377, -122.8925] },
  { id: 'v7', hours: 7, name: '7-Hour Croker Island Voyage', destination: 'Croker Island', area: 'Indian Arm', price: 4200, url: `${HV}/7-hour-sauna-boat-session/`, blurb: 'Deep into Indian Arm to Croker Island.', at: [49.4225, -122.8795] },
  { id: 'v8', hours: 8, name: '8-Hour Granite Falls Expedition', destination: 'Granite Falls', area: 'Head of Indian Arm', price: 4800, url: `${HV}/8-hour-sauna-boat-session/`, blurb: 'The full length of Indian Arm to Granite Falls.', at: [49.4445, -122.8665] },
];

export const DOCK: [number, number] = [49.2805, -122.845];

export const OCCASIONS = [
  { name: 'Birthdays', meta: '3 hours · $1,800', url: `${HV}/birthday-sauna-boat-vancouver/` },
  { name: 'Bachelorettes', meta: '3 hours · $1,800', url: `${HV}/bachelorette-party-sauna-boat-vancouver/` },
  { name: 'Bachelor parties', meta: '3 hours · $1,800', url: `${HV}/bachelor-voyage/` },
  { name: 'Corporate outings', meta: '3 hours · $1,800', url: `${HV}/corporate-team-building-sauna-boat-vancouver/` },
  { name: 'Small-business groups', meta: '3 hours · $1,800', url: `${HV}/small-business-sauna-boat-vancouver/` },
  { name: 'Romantic charters', meta: '3 hours · $1,800', url: `${HV}/romantic-voyage/` },
  { name: 'Families', meta: '3 hours · $1,800 · ages 14+ with a guardian', url: `${HV}/family-sauna-boat-experience/` },
  { name: 'Crabbing, 3 hours', meta: 'Admiralty Point · $1,800', url: `${HV}/crabbing-trip-vancouver/` },
  { name: 'Crabbing, 5 hours', meta: 'Two traps and bait · $3,000', url: `${HV}/5-hour-crabbing-voyage/` },
];

export const INCLUDED = [
  ['Private boat', 'The whole 35 ft cedar vessel, just your group'],
  ['Captain and fuel', 'A certified captain runs the boat'],
  ['Hot cedar sauna', 'Wood-lined sauna on board'],
  ['Indoor lounge and music', 'Bluetooth speakers and USB charging'],
  ['Rooftop lounge', 'Panoramic deck up top'],
  ['Washroom and changing area', 'Private, with sink and drinking water'],
  ['Fresh and saltwater showers', 'Rinse off between rounds'],
  ['Paddleboard and floaties', 'No extra charge'],
  ['360° camera', 'Capture the group, no extra charge'],
] as const;

export const VIDEOS = [
  'Bachelorette party',
  'Birthday party',
  'Crabbing adventure',
  'Summer water activities',
  'Indian Arm waterfall',
];
