// Cleaniqo pricing engine
// Source: Cleaniqo official price list (spreadsheet, Apr 2026)
// Services offered online: Regular, Deep, End of Tenancy
// Short-let turnovers + recurring schedules are arranged over the phone.

export const SERVICES = [
  {
    key: 'regular',
    label: 'Regular Clean',
    short: 'Regular Clean',
    fromPrice: 60,
    desc: 'Standard cleaning service for maintaining your home',
  },
  {
    key: 'deep',
    label: 'Deep Clean',
    short: 'Deep Clean',
    fromPrice: 100,
    desc: 'Top-to-bottom clean — inside appliances, skirtings, detailed work',
  },
  {
    key: 'end_of_tenancy',
    label: 'End of Tenancy',
    short: 'End of Tenancy',
    fromPrice: 120,
    desc: 'Deposit-back standard, agent approved',
  },
  {
    key: 'rooms',
    label: 'Choose rooms',
    short: 'Choose rooms',
    fromPrice: 60,
    desc: 'Just the rooms you choose, regular or deep for each',
  },
  {
    key: 'specialist',
    label: 'Specialist Clean',
    short: 'Specialist Clean',
    fromPrice: 25,
    desc: 'Carpets, sofas, ovens, windows and more, booked on their own',
  },
];

// Property types offered by the form. `sizeKey` indexes the price/time tables below.
export const PROPERTY_TYPES = [
  { key: 'house_share', label: 'Bedroom in house share', sizeKey: 'share', bedrooms: 0    },
  { key: 'studio',      label: 'Studio',                 sizeKey: 'studio', bedrooms: 0   },
  { key: 'one_bed',     label: 'One Bedroom Property',   sizeKey: 'bed1', bedrooms: 1     },
  { key: 'two_bed',     label: 'Two Bedroom Property',   sizeKey: 'bed2', bedrooms: 2     },
  { key: 'three_bed',   label: 'Three Bedroom Property', sizeKey: 'bed3', bedrooms: 3     },
  { key: 'four_bed',    label: 'Four Bedroom Property',  sizeKey: 'bed4', bedrooms: 4     },
  { key: 'five_bed',    label: 'Five Bedroom Property',  sizeKey: 'bed5', bedrooms: 5     },
  { key: 'six_bed',     label: 'Six Bedroom Property',   sizeKey: 'bed6', bedrooms: 6     },
];

// Base prices by property size (one-off, in GBP)
// End of Tenancy is Deep + 20%.
export const BASE_PRICES = {
  regular: {
    share:  60,
    studio: 60,
    bed1:   70,
    bed2:   90,
    bed3:  110,
    bed4:  120,
    bed5:  150,
    bed6:  180,
  },
  deep: {
    share: 100,
    studio:130,
    bed1:  160,
    bed2:  200,
    bed3:  250,
    bed4:  340,
    bed5:  400,
    bed6:  650,
  },
  // End of Tenancy = Deep + 20% (owner, 23 Oct 2026; Cleaniqo price guide).
  // It includes the inside fridge/freezer and stairs, which are add-ons on Deep.
  // Inside oven is an add-on on End of Tenancy too (£75, owner 30 Dec 2026; prices unchanged).
  end_of_tenancy: {
    share: 120,
    studio:155,
    bed1:  190,
    bed2:  240,
    bed3:  300,
    bed4:  410,
    bed5:  480,
    bed6:  780,
  },
};

// Extra bathroom surcharges — stepped, not linear (as per price list).
// Keys = number of extra bathrooms beyond the one included with the property.
export const EXTRA_BATH_SURCHARGE = {
  regular:        { 0: 0, 1: 15, 2: 30, 3: 40, 4: 50 },
  deep:           { 0: 0, 1: 35, 2: 70, 3: 100, 4: 130 },   // £35 each from 27 Dec 2026 (owner; 188)
  end_of_tenancy: { 0: 0, 1: 40, 2: 85, 3: 120, 4: 155 },  // deep + 20%, rounded to £5 (owner, 27 Dec 2026; 188a/188b)
};

// Estimated time of completion (in hours) for a SINGLE cleaner.
// Expressed as [minHours, maxHours]. Drives the sidebar ETA display.
export const ETA_ONE_CLEANER = {
  regular: {
    share:  [1,   1.5],
    studio: [1.5, 2],
    bed1:   [2,   2.5],
    bed2:   [2.5, 3],
    bed3:   [3,   3.5],
    bed4:   [4,   4.5],
    bed5:   [4.5, 5.5],
    bed6:   [5.5, 6],
  },
  deep: {
    share:  [2,   3],
    studio: [3,   4],
    bed1:   [4,   5],
    bed2:   [5,   6],
    bed3:   [6,   7.5],
    bed4:   [7.5, 9],
    bed5:   [9,   11],
    bed6:   [11,  12.5],   // a 6-bed is one bedroom's time (90 min) more than a 5-bed (owner, 27 Dec 2026)
  },
  // End of Tenancy = Deep + 1.5 h (fridge included; the oven add-on adds its own 60 min).
  end_of_tenancy: {
    share:  [3.5, 4.5],
    studio: [4.5, 5.5],
    bed1:   [5.5, 6.5],
    bed2:   [6.5, 7.5],
    bed3:   [7.5, 9],
    bed4:   [9, 10.5],
    bed5:   [10.5, 12.5],
    bed6:   [12.5, 14],
  },
};

// ETA for TWO cleaners — only applies to Deep / End of Tenancy, studios and up.
// null = not offered for that size (e.g. a bedroom in a house share).
export const ETA_TWO_CLEANERS = {
  deep: {
    share:  null,
    studio: [1.5, 2.5],
    bed1:   [2,   2.5],
    bed2:   [2.5, 3.5],
    bed3:   [3,   4],
    bed4:   [4,   5],
    bed5:   [4.5, 6],
    bed6:   [6,   7.5],
  },
  end_of_tenancy: {
    share:  null,
    studio: [2.25, 3.25],
    bed1:   [2.75, 3.25],
    bed2:   [3.25, 4.25],
    bed3:   [3.75, 4.75],
    bed4:   [4.75, 5.75],
    bed5:   [5.25, 6.75],
    bed6:   [6.75, 8.25],
  },
};

// Extra bathroom time (1 cleaner, hours) — cumulative per count of extras.
// Each extra bathroom takes a room's time (owner, 27 Dec 2026, from the time table's own arithmetic): regular up to
// 40 min, deep and end of tenancy up to 80 min. The top of each range is what the booking is scheduled for.
export const EXTRA_BATH_TIME = {
  regular:        { 0: [0,0], 1: [0.5, 40/60], 2: [1, 80/60],  3: [1.5, 2], 4: [2, 160/60] },
  deep:           { 0: [0,0], 1: [1,   80/60], 2: [2, 160/60], 3: [3,   4], 4: [4, 320/60] },
  end_of_tenancy: { 0: [0,0], 1: [1,   80/60], 2: [2, 160/60], 3: [3,   4], 4: [4, 320/60] },
};

// Large homes (owner, 27 Dec 2026): more than 7 hours of work for one cleaner is shared, so nobody works more than
// 7 hours, up to 4 cleaners. Same rule as the database (crew_for_minutes, app_config team_of_two_over_minutes).
export const CREW_MAX_MINUTES = 420;
const CREW_MAX = 4;
export function crewFor(minutes) {
  return Math.min(Math.max(Math.ceil((Number(minutes) || 0) / CREW_MAX_MINUTES), 1), CREW_MAX);
}

// ── Add-ons ─────────────────────────────────────────────────────────────────
// Same keys, prices and minutes as the dashboard's service_extras (migration 025).
// The server repeats this calculation and refuses a booking whose total differs.
// Each tile is ticked on; `pick: 'one'` shows a choice, `pick: 'count'` shows
// quantities, a tile with no `pick` is just on or off.
const ALL = ['regular', 'deep', 'end_of_tenancy'];
// Specialist cleans on their own (owner, 26 Oct 2026): the same add-ons at the same prices, no home clean.
const SPEC = 'specialist';

export const ADDONS = [
  { id: 'oven', label: 'Inside oven', services: ['regular', 'deep', 'end_of_tenancy', SPEC, 'rooms'],
    options: [{ key: 'oven', label: 'Inside oven', price: 75, minutes: 60 }] },
  { id: 'fridge', label: 'Inside fridge', services: ['regular', 'deep', SPEC, 'rooms'],
    options: [{ key: 'fridge', label: 'Inside fridge', price: 30, minutes: 30 }] },
  { id: 'upholstery', label: 'Sofa & armchair steam', services: [...ALL, SPEC, 'rooms'], pick: 'count',
    minCharge: 60, setupMinutes: 15,
    help: 'Not for leather, silk or velvet. £60 minimum. We’ll ask for a photo of the care label.',
    options: [
      { key: 'uph_armchair', label: 'Armchair', price: 25, minutes: 15 },
      { key: 'uph_2seat', label: '2-seater', price: 40, minutes: 30 },
      { key: 'uph_3seat', label: '3-seater', price: 60, minutes: 45 },
    ] },
  { id: 'carpet', label: 'Carpet clean', services: [...ALL, SPEC, 'rooms'], pick: 'count',
    options: [{ key: 'carpet', label: 'Rooms', price: 60, minutes: 45 }] },
  { id: 'curtains', label: 'Curtain steam', services: ['deep', 'end_of_tenancy', SPEC, 'rooms'], pick: 'count',
    help: 'A refresh where they hang, not stain removal. Full length = over 1.5 m drop.',
    options: [
      { key: 'curtain_half', label: 'Half-length pair', price: 30, minutes: 20 },
      { key: 'curtain_full', label: 'Full-length pair', price: 40, minutes: 30 },
    ] },
  { id: 'windows', label: 'Outside windows', services: [...ALL, SPEC, 'rooms'], pick: 'one',
    help: 'Ground floor, reachable from the ground. More windows? £3 each, added on the day.',
    options: [
      { key: 'windows_flat', label: 'Flat, up to 6', price: 25, minutes: 30 },
      { key: 'windows_house', label: 'House, up to 10', price: 35, minutes: 45 },
    ] },
  { id: 'outdoor', label: 'Balcony, patio, garden', services: [...ALL, 'rooms'], pick: 'one',
    help: 'Sweep, clear leaves, wipe furniture. No gardening. We’ll ask for a photo.',
    options: [
      { key: 'balcony', label: 'Balcony / small patio', price: 30, minutes: 30 },
      { key: 'outdoor_large', label: 'Garden / large patio', price: 50, minutes: 60 },
    ] },
  { id: 'stairs', label: 'Stairs', services: ['regular', 'deep', 'rooms'], pick: 'count',
    options: [{ key: 'staircase', label: 'Flights', price: 25, minutes: 30 }] },
  { id: 'garage', label: 'Garage (empty)', services: ['end_of_tenancy'], pick: 'one',
    options: [
      { key: 'garage_single', label: 'Single', price: 45, minutes: 45 },
      { key: 'garage_double', label: 'Double', price: 65, minutes: 75 },
    ] },
  // Garage on regular, deep and chosen rooms (owner, 1 Jan 2027). Priced from end of tenancy's garage (deep + 20%):
  // deep about £40 / £55, regular about half. We clean around what is stored. Same keys as service_extras (197).
  { id: 'garage_regular', label: 'Garage', services: ['regular'], pick: 'one',
    help: 'Sweep, cobwebs and wipe what we can reach. We clean around stored items and don’t move heavy ones. Oil stains not included.',
    options: [
      { key: 'garage_single_regular', label: 'Single', price: 20, minutes: 30 },
      { key: 'garage_double_regular', label: 'Double', price: 30, minutes: 50 },
    ] },
  { id: 'garage_deep', label: 'Garage', services: ['deep'], pick: 'one',
    help: 'Sweep, cobwebs and wipe what we can reach. We clean around stored items and don’t move heavy ones. Oil stains not included.',
    options: [
      { key: 'garage_single_deep', label: 'Single', price: 40, minutes: 45 },
      { key: 'garage_double_deep', label: 'Double', price: 55, minutes: 75 },
    ] },
  { id: 'garage_rooms', label: 'Garage', services: ['rooms'], pick: 'one',
    help: 'Sweep, cobwebs and wipe what we can reach. We clean around stored items and don’t move heavy ones. Oil stains not included.',
    options: [
      { key: 'garage_single_regular', label: 'Single — regular', price: 20, minutes: 30 },
      { key: 'garage_double_regular', label: 'Double — regular', price: 30, minutes: 50 },
      { key: 'garage_single_deep', label: 'Single — deep', price: 40, minutes: 45 },
      { key: 'garage_double_deep', label: 'Double — deep', price: 55, minutes: 75 },
    ] },
  { id: 'eco', label: 'Eco products', services: [...ALL, 'rooms'],
    options: [{ key: 'eco', label: 'Eco products', price: 15, minutes: 0 }] },
  // Large homes (owner, 27 Dec 2026). Asked with the home's size, not shown among the add-ons (`room: true`).
  // Other rooms by type: time relative to an average room (regular 40 min, deep 80 min), priced at the service's own
  // hourly rate; end of tenancy deep + 20%. Same keys, prices and minutes as the database's service_extras (186, 186b).
  { id: 'rooms_regular', label: 'Other rooms', services: ['regular'], pick: 'count', room: 'other',
    options: [
      { key: 'room_study_regular', type: 'study', label: 'Study or home office', price: 15, minutes: 30 },
      { key: 'room_dining_regular', type: 'dining', label: 'Dining room', price: 20, minutes: 40 },
      { key: 'room_reception_regular', type: 'reception', label: 'Extra living or reception room', price: 25, minutes: 50 },
      { key: 'room_playroom_regular', type: 'playroom', label: 'Playroom or games room', price: 25, minutes: 50 },
      { key: 'room_utility_regular', type: 'utility', label: 'Utility room', price: 15, minutes: 30 },
      { key: 'room_cloakroom_regular', type: 'cloakroom', label: 'Cloakroom (toilet and basin)', price: 10, minutes: 20 },
      { key: 'room_conservatory_regular', type: 'conservatory', label: 'Conservatory or sunroom', price: 25, minutes: 50 },
      { key: 'room_loft_regular', type: 'loft', label: 'Loft or basement room', price: 20, minutes: 40 },
      { key: 'room_regular', type: 'other', label: 'Something else', price: 20, minutes: 40 },
    ] },
  { id: 'rooms_deep', label: 'Other rooms', services: ['deep'], pick: 'count', room: 'other',
    options: [
      { key: 'room_study_deep', type: 'study', label: 'Study or home office', price: 35, minutes: 60 },
      { key: 'room_dining_deep', type: 'dining', label: 'Dining room', price: 45, minutes: 80 },
      { key: 'room_reception_deep', type: 'reception', label: 'Extra living or reception room', price: 55, minutes: 100 },
      { key: 'room_playroom_deep', type: 'playroom', label: 'Playroom or games room', price: 55, minutes: 100 },
      { key: 'room_utility_deep', type: 'utility', label: 'Utility room', price: 35, minutes: 60 },
      { key: 'room_cloakroom_deep', type: 'cloakroom', label: 'Cloakroom (toilet and basin)', price: 25, minutes: 40 },
      { key: 'room_conservatory_deep', type: 'conservatory', label: 'Conservatory or sunroom', price: 55, minutes: 100 },
      { key: 'room_loft_deep', type: 'loft', label: 'Loft or basement room', price: 45, minutes: 80 },
      { key: 'room_deep', type: 'other', label: 'Something else', price: 45, minutes: 80 },
    ] },
  { id: 'rooms_eot', label: 'Other rooms', services: ['end_of_tenancy'], pick: 'count', room: 'other',
    options: [
      { key: 'room_study_eot', type: 'study', label: 'Study or home office', price: 40, minutes: 60 },
      { key: 'room_dining_eot', type: 'dining', label: 'Dining room', price: 55, minutes: 80 },
      { key: 'room_reception_eot', type: 'reception', label: 'Extra living or reception room', price: 65, minutes: 100 },
      { key: 'room_playroom_eot', type: 'playroom', label: 'Playroom or games room', price: 65, minutes: 100 },
      { key: 'room_utility_eot', type: 'utility', label: 'Utility room', price: 40, minutes: 60 },
      { key: 'room_cloakroom_eot', type: 'cloakroom', label: 'Cloakroom (toilet and basin)', price: 30, minutes: 40 },
      { key: 'room_conservatory_eot', type: 'conservatory', label: 'Conservatory or sunroom', price: 65, minutes: 100 },
      { key: 'room_loft_eot', type: 'loft', label: 'Loft or basement room', price: 55, minutes: 80 },
      { key: 'room_eot', type: 'other', label: 'Something else', price: 55, minutes: 80 },
    ] },
  // Choose rooms (owner, 27 Dec 2026): just the rooms wanted, regular or deep for each. Per-room prices split from
  // each price list's own time table. Same keys as the database (187). Shown on its own page. The whole-home cap and the
  // £60 minimum per visit are applied in computeQuote (187b).
  { id: 'rooms_visit', label: 'Rooms', services: ['rooms'], pick: 'count', chooser: true, plainLabels: true,
    options: [
      { key: 'pick_kitchen_regular', type: 'kitchen', level: 'regular', name: 'Kitchen', label: 'Kitchen — regular', price: 25, minutes: 45 },
      { key: 'pick_kitchen_deep', type: 'kitchen', level: 'deep', name: 'Kitchen', label: 'Kitchen — deep', price: 50, minutes: 90 },
      { key: 'pick_bathroom_regular', type: 'bathroom', level: 'regular', name: 'Bathroom', label: 'Bathroom — regular', price: 20, minutes: 40 },
      { key: 'pick_bathroom_deep', type: 'bathroom', level: 'deep', name: 'Bathroom', label: 'Bathroom — deep', price: 45, minutes: 80 },
      { key: 'pick_living_regular', type: 'living', level: 'regular', name: 'Living room', label: 'Living room — regular', price: 20, minutes: 35 },
      { key: 'pick_living_deep', type: 'living', level: 'deep', name: 'Living room', label: 'Living room — deep', price: 40, minutes: 70 },
      { key: 'pick_bedroom_regular', type: 'bedroom', level: 'regular', name: 'Bedroom', label: 'Bedroom — regular', price: 15, minutes: 30 },
      { key: 'pick_bedroom_deep', type: 'bedroom', level: 'deep', name: 'Bedroom', label: 'Bedroom — deep', price: 35, minutes: 60 },
      { key: 'pick_study_regular', type: 'study', level: 'regular', name: 'Study or home office', label: 'Study or home office — regular', price: 15, minutes: 30 },
      { key: 'pick_study_deep', type: 'study', level: 'deep', name: 'Study or home office', label: 'Study or home office — deep', price: 35, minutes: 60 },
      { key: 'pick_dining_regular', type: 'dining', level: 'regular', name: 'Dining room', label: 'Dining room — regular', price: 20, minutes: 40 },
      { key: 'pick_dining_deep', type: 'dining', level: 'deep', name: 'Dining room', label: 'Dining room — deep', price: 45, minutes: 80 },
      { key: 'pick_reception_regular', type: 'reception', level: 'regular', name: 'Extra living or reception room', label: 'Extra living or reception room — regular', price: 25, minutes: 50 },
      { key: 'pick_reception_deep', type: 'reception', level: 'deep', name: 'Extra living or reception room', label: 'Extra living or reception room — deep', price: 55, minutes: 100 },
      { key: 'pick_playroom_regular', type: 'playroom', level: 'regular', name: 'Playroom or games room', label: 'Playroom or games room — regular', price: 25, minutes: 50 },
      { key: 'pick_playroom_deep', type: 'playroom', level: 'deep', name: 'Playroom or games room', label: 'Playroom or games room — deep', price: 55, minutes: 100 },
      { key: 'pick_utility_regular', type: 'utility', level: 'regular', name: 'Utility room', label: 'Utility room — regular', price: 15, minutes: 30 },
      { key: 'pick_utility_deep', type: 'utility', level: 'deep', name: 'Utility room', label: 'Utility room — deep', price: 35, minutes: 60 },
      { key: 'pick_cloakroom_regular', type: 'cloakroom', level: 'regular', name: 'Cloakroom (toilet and basin)', label: 'Cloakroom — regular', price: 10, minutes: 20 },
      { key: 'pick_cloakroom_deep', type: 'cloakroom', level: 'deep', name: 'Cloakroom (toilet and basin)', label: 'Cloakroom — deep', price: 25, minutes: 40 },
      { key: 'pick_conservatory_regular', type: 'conservatory', level: 'regular', name: 'Conservatory or sunroom', label: 'Conservatory or sunroom — regular', price: 25, minutes: 50 },
      { key: 'pick_conservatory_deep', type: 'conservatory', level: 'deep', name: 'Conservatory or sunroom', label: 'Conservatory or sunroom — deep', price: 55, minutes: 100 },
      { key: 'pick_loft_regular', type: 'loft', level: 'regular', name: 'Loft or basement room', label: 'Loft or basement room — regular', price: 20, minutes: 40 },
      { key: 'pick_loft_deep', type: 'loft', level: 'deep', name: 'Loft or basement room', label: 'Loft or basement room — deep', price: 45, minutes: 80 },
      { key: 'pick_other_regular', type: 'other', level: 'regular', name: 'Something else', label: 'Something else — regular', price: 20, minutes: 40 },
      { key: 'pick_other_deep', type: 'other', level: 'deep', name: 'Something else', label: 'Something else — deep', price: 45, minutes: 80 },
    ] },
  // Bedrooms over six: only with a 6-bed (computeQuote drops them otherwise).
  { id: 'bedrooms_regular', label: 'Bedrooms over six', services: ['regular'], pick: 'count', room: 'bedroom',
    options: [{ key: 'bedroom_regular', label: 'Bedrooms', price: 25, minutes: 45 }] },
  { id: 'bedrooms_deep', label: 'Bedrooms over six', services: ['deep'], pick: 'count', room: 'bedroom',
    options: [{ key: 'bedroom_deep', label: 'Bedrooms', price: 50, minutes: 90 }] },
  { id: 'bedrooms_eot', label: 'Bedrooms over six', services: ['end_of_tenancy'], pick: 'count', room: 'bedroom',
    options: [{ key: 'bedroom_eot', label: 'Bedrooms', price: 60, minutes: 90 }] },
];

// The room counts for a service: { other: tile, bedroom: tile } (no tiles for specialist).
export function roomTilesFor(service) {
  const tiles = ADDONS.filter((a) => a.room && a.services.includes(service));
  return { other: tiles.find((t) => t.room === 'other') || null, bedroom: tiles.find((t) => t.room === 'bedroom') || null };
}

// Shown under the add-ons on End of Tenancy, so nobody pays twice.
export const INCLUDED_NOTE = {
  end_of_tenancy: 'Inside fridge/freezer and stairs are already included. Inside the oven is an add-on.',
};

export function addonsFor(service) {
  return ADDONS.filter((a) => a.services.includes(service));
}

// Turn {key: qty} into priced lines for this service. Unknown, not-offered or
// zero-quantity add-ons are dropped; the server refuses them outright.
export function priceAddons(service, selected = {}) {
  const lines = [];
  let total = 0;
  let minutes = 0;
  for (const tile of addonsFor(service)) {
    let tileTotal = 0;
    let picked = 0;
    for (const o of tile.options) {
      const qty = Math.floor(Number(selected[o.key]) || 0);
      if (qty < 1) continue;
      if (tile.pick === 'one' && picked > 0) continue;   // one option only
      const q = tile.pick === 'count' ? Math.min(qty, 20) : 1;
      picked += 1;
      lines.push({ key: o.key, qty: q, label: tile.plainLabels ? `${o.label}${q > 1 ? ` × ${q}` : ''}` : tile.options.length === 1 ? `${tile.label}${q > 1 ? ` × ${q}` : ''}` : `${tile.label} — ${o.label}${q > 1 ? ` × ${q}` : ''}`, amount: o.price * q });
      tileTotal += o.price * q;
      minutes += o.minutes * q;
    }
    if (picked && tile.minCharge && tileTotal < tile.minCharge) {
      lines.push({ key: `${tile.id}_minimum`, qty: 1, label: tile.plainLabels ? 'Minimum visit top-up' : `${tile.label} — minimum charge`, amount: tile.minCharge - tileTotal });
      tileTotal = tile.minCharge;
    }
    if (picked && tile.setupMinutes) minutes += tile.setupMinutes;
    total += tileTotal;
  }
  return { lines, total: +total.toFixed(2), minutes };
}

// The card is charged the full amount at booking (owner, 26 Nov 2026) —
// so the customer always sees the full amount as the figure to be charged.

function lookup(table, service, size, fallback = 0) {
  return table?.[service]?.[size] ?? fallback;
}

function addRange(a, b) {
  if (!a || !b) return a || b || [0, 0];
  return [a[0] + b[0], a[1] + b[1]];
}

// Chosen rooms (187b, 187d): the whole-home price the rooms are capped at: regular home, deep home, or for a mix the regular
// home plus the deep difference for each deep room (never more than the deep home);
// bedrooms and bathrooms chosen give the size; other rooms at that level's prices; bedrooms over six. Same as the
// database's rooms_whole_home_cap.
const ROOMS_MINIMUM = 60;
export function roomsWholeHomeCap(addons = {}) {
  const picks = Object.entries(addons).filter(([k, q]) => k.startsWith('pick_') && Number(q) > 0);
  if (!picks.length) return null;
  const count = (t) => picks.filter(([k]) => k.startsWith(`pick_${t}_`)).reduce((a, [, q]) => a + Number(q), 0);
  const beds = count('bedroom');
  const baths = Math.max(count('bathroom'), 1);
  const sizeKey = beds === 0 ? 'studio' : `bed${Math.min(beds, 6)}`;
  const anyDeep = picks.some(([k]) => k.endsWith('_deep'));
  const anyReg = picks.some(([k]) => k.endsWith('_regular'));
  const reg = roomsHomeAtLevel(picks, 'regular');
  const deep = roomsHomeAtLevel(picks, 'deep');
  let level; let cap;
  if (!anyDeep) { level = 'regular'; cap = reg.price; }
  else if (!anyReg) { level = 'deep'; cap = deep.price; }
  else {
    const opts = (ADDONS.find((t) => t.chooser) || { options: [] }).options;
    let up = 0;
    for (const [k, q] of picks) {
      if (!k.endsWith('_deep')) continue;
      const d = opts.find((o) => o.key === k);
      const r = opts.find((o) => o.key === k.replace(/_deep$/, '_regular'));
      if (d && r) up += (d.price - r.price) * Number(q);
    }
    level = 'mixed'; cap = Math.min(reg.price + up, deep.price);
  }
  return { level, size: sizeKey, beds, baths, cap: +cap.toFixed(2) };
}

// Chosen rooms (187c, owner 27 Dec 2026): an order with ROOMS_HOME_FROM_BEDROOMS or more bedrooms and a bathroom is
// priced and timed as the home those rooms make (list price for that many bedrooms and bathrooms, other rooms at the
// whole-home room prices, bedrooms over six). All regular → regular home; all deep → deep home; mixed → regular home
// plus the deep difference for each room chosen as deep, never more than the deep home. Same as the database's
// rooms_whole_home. Minutes are one cleaner's, rooms only.
export const ROOMS_HOME_FROM_BEDROOMS = 4;
function roomsHomeAtLevel(picks, level) {
  const count = (t) => picks.filter(([k]) => k.startsWith(`pick_${t}_`)).reduce((a, [, q]) => a + Number(q), 0);
  const beds = count('bedroom');
  const baths = Math.max(count('bathroom'), 1);
  const sizeKey = beds === 0 ? 'studio' : `bed${Math.min(beds, 6)}`;
  let price = lookup(BASE_PRICES, level, sizeKey, 0) + lookup(EXTRA_BATH_SURCHARGE, level, Math.min(baths - 1, 4), 0);
  let minutes = Math.round((ETA_ONE_CLEANER?.[level]?.[sizeKey]?.[1] || 0) * 60 + (EXTRA_BATH_TIME?.[level]?.[Math.min(baths - 1, 4)]?.[1] || 0) * 60);
  const tiles = roomTilesFor(level);
  for (const [k, q] of picks) {
    const type = k.split('_')[1];
    if (['kitchen', 'bathroom', 'living', 'bedroom'].includes(type)) continue;
    const o = tiles.other && tiles.other.options.find((x) => x.type === type);
    if (o) { price += o.price * Number(q); minutes += o.minutes * Number(q); }
  }
  if (beds > 6 && tiles.bedroom) { price += (beds - 6) * tiles.bedroom.options[0].price; minutes += (beds - 6) * tiles.bedroom.options[0].minutes; }
  return { price, minutes };
}
export function roomsWholeHome(addons = {}) {
  const picks = Object.entries(addons).filter(([k, q]) => k.startsWith('pick_') && Number(q) > 0);
  const count = (t) => picks.filter(([k]) => k.startsWith(`pick_${t}_`)).reduce((a, [, q]) => a + Number(q), 0);
  if (count('bedroom') < ROOMS_HOME_FROM_BEDROOMS || count('bathroom') < 1) return null;
  const reg = roomsHomeAtLevel(picks, 'regular');
  const deep = roomsHomeAtLevel(picks, 'deep');
  const anyDeep = picks.some(([k]) => k.endsWith('_deep'));
  const anyReg = picks.some(([k]) => k.endsWith('_regular'));
  if (!anyDeep) return { level: 'regular', ...reg };
  if (!anyReg) return { level: 'deep', ...deep };
  const opts = (ADDONS.find((t) => t.chooser) || { options: [] }).options;
  let up = 0; let upMin = 0;
  for (const [k, q] of picks) {
    if (!k.endsWith('_deep')) continue;
    const d = opts.find((o) => o.key === k);
    const r = opts.find((o) => o.key === k.replace(/_deep$/, '_regular'));
    if (d && r) { up += (d.price - r.price) * Number(q); upMin += (d.minutes - r.minutes) * Number(q); }
  }
  return { level: 'mixed', price: Math.min(reg.price + up, deep.price), minutes: Math.min(reg.minutes + upMin, deep.minutes) };
}

export function computeQuote(state) {
  const empty = {
    base: 0, bathSurcharge: 0, extras: 0, extrasLines: [], subtotal: 0, total: 0,
    etaOne: null, etaTwo: null,
  };
  const { service, propertyType, extraBathrooms = 0, addons = {} } = state;
  // Specialist on its own: only the add-ons, plus 15 minutes to set up. No home size or bathrooms.
  // Chosen rooms (owner, 27 Dec 2026) work the same way: only what is chosen, plus 15 minutes to set up. A full custom
  // order (187b): rooms at regular or deep plus any extras; the rooms are capped at the whole-home price; £60 minimum per visit.
  if (service === 'specialist' || service === 'rooms') {
    const add = priceAddons(service, addons);
    let h = 0.25 + add.minutes / 60;
    const home = service === 'rooms' ? roomsWholeHome(addons) : null;
    if (home) {
      const opts = (ADDONS.find((t) => t.chooser) || { options: [] }).options;
      const pickMin = opts.reduce((a, o) => a + o.minutes * Math.min(Math.floor(Number(addons[o.key]) || 0), 20), 0);
      h = (Math.max(home.minutes, 15 + pickMin) + (add.minutes - pickMin)) / 60;
    }
    const crew = add.lines.length ? crewFor(Math.round(h * 60)) : 1;
    const adjustLines = [];
    if (service === 'rooms' && add.lines.length) {
      const rooms = add.lines.filter((l) => l.key.startsWith('pick_')).reduce((a, l) => a + l.amount, 0);
      const cap = home ? null : roomsWholeHomeCap(addons);
      if (home && rooms !== home.price) adjustLines.push({ key: 'whole_home_rate', label: 'Whole-home rate (4+ bedrooms with a bathroom)', amount: +(home.price - rooms).toFixed(2), home });
      if (cap && rooms > cap.cap) adjustLines.push({ key: 'whole_home_cap', label: 'Capped at the whole-home price', amount: +(cap.cap - rooms).toFixed(2), cap });
      const sub = add.total + adjustLines.reduce((a, l) => a + l.amount, 0);
      if (sub > 0 && sub < ROOMS_MINIMUM) adjustLines.push({ key: 'rooms_visit_minimum', label: 'Minimum visit top-up', amount: +(ROOMS_MINIMUM - sub).toFixed(2) });
    }
    const total = +(add.total + adjustLines.reduce((a, l) => a + l.amount, 0)).toFixed(2);
    return { ...empty, extras: add.total, extrasLines: add.lines, adjustLines, subtotal: total, total, etaOne: add.lines.length ? [h, h] : null,
      crew, etaCrew: add.lines.length ? [h / crew, h / crew] : null };
  }
  if (!service || !propertyType) return empty;

  const pt = PROPERTY_TYPES.find((p) => p.key === propertyType);
  if (!pt) return empty;
  const size = pt.sizeKey;

  const base = lookup(BASE_PRICES, service, size, 0);
  const baths = Math.min(Math.max(Number(extraBathrooms) || 0, 0), 4);
  const bathSurcharge = lookup(EXTRA_BATH_SURCHARGE, service, baths, 0);
  // Bedrooms over six only count on a 6-bed.
  const bedTile = roomTilesFor(service).bedroom;
  const chosen = bedTile && propertyType !== 'six_bed'
    ? Object.fromEntries(Object.entries(addons).filter(([k]) => !bedTile.options.some((o) => o.key === k))) : addons;
  const add = priceAddons(service, chosen);

  const subtotal = base + bathSurcharge + add.total;
  const total = +subtotal.toFixed(2);

  // Base ETA + any extra-bath time + add-on time
  const addHours = add.minutes / 60;
  const baseEtaOne = ETA_ONE_CLEANER?.[service]?.[size] || null;
  const bathEta    = EXTRA_BATH_TIME?.[service]?.[baths] || [0, 0];
  const etaOne     = baseEtaOne ? addRange(addRange(baseEtaOne, bathEta), [addHours, addHours]) : null;

  // Two cleaners share the extra-bath and add-on time (~halve)
  const baseEtaTwo = ETA_TWO_CLEANERS?.[service]?.[size] || null;
  const etaTwo = baseEtaTwo
    ? addRange(baseEtaTwo, [(bathEta[0] + addHours) / 2, (bathEta[1] + addHours) / 2])
    : null;

  // How many cleaners, and roughly how long each works (large homes, 27 Dec 2026).
  const crew = etaOne ? crewFor(Math.round(etaOne[1] * 60)) : 1;
  const etaCrew = etaOne ? [etaOne[0] / crew, etaOne[1] / crew] : null;

  return {
    base,
    bathSurcharge,
    extras: add.total,
    extrasLines: add.lines,
    subtotal: +subtotal.toFixed(2),
    total,
    etaOne,
    etaTwo,
    crew,
    etaCrew,
  };
}

// Format an [a,b] hours range into "2 – 2.5 hours". Handles single-value ranges.
export function formatEta(range) {
  if (!range) return null;
  // Round to the nearest quarter hour so add-on minutes don't show as 6.08 hours.
  const [a, b] = range.map((h) => Math.round(h * 4) / 4);
  const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, ''));
  if (a === b) return `${fmt(a)} hours`;
  return `${fmt(a)} – ${fmt(b)} hours`;
}

export function money(n) {
  const v = Number(n || 0);
  return `£${v.toLocaleString('en-GB', { minimumFractionDigits: v % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
}

// UK domestic phone validation — accepts 0 + 10 digits, strips spaces.
// Rejects numbers starting with +44 (per product decision: domestic 0 only).
export function validateUkPhone(raw) {
  const v = String(raw || '').replace(/[\s\-()]/g, '');
  if (!v) return { ok: false, error: 'Phone is required' };
  if (v.startsWith('+')) return { ok: false, error: 'Enter your number starting with 0 (no +44)' };
  if (!/^0\d{9,10}$/.test(v)) return { ok: false, error: 'UK number, e.g. 07123 456789' };
  return { ok: true, value: v };
}

// UK postcode (permissive — final validation at the Stripe/admin side)
export function validateUkPostcode(raw) {
  const v = String(raw || '').replace(/\s+/g, '').toUpperCase();
  if (!v) return { ok: false, error: 'Postcode is required' };
  if (!/^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(v)) {
    return { ok: false, error: 'Enter a valid UK postcode, e.g. SW1A 1AA' };
  }
  // Re-insert the space before the last 3 chars for display
  const display = v.slice(0, v.length - 3) + ' ' + v.slice(-3);
  return { ok: true, value: display };
}
