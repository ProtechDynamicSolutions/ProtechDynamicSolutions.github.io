/* Example data for the Red Penguin tools demo. Every name, price, weight and time here is made up.
   Dates are set from today so the demo never goes stale. */
'use strict';

const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); };
const daysBetween = (a, b) => Math.round((fromIso(b) - fromIso(a)) / 864e5);
const TODAY = iso(new Date());
const D = n => addDays(TODAY, n);

/* qty in the store, hire price a day, cost to replace, weight, electrical, how many one label covers */
const STOCK = [
  { id: 'DECK', n: 'Stage deck 2.4 x 1.2 m', cat: 'Staging', qty: 60, rate: 25, repl: 450, kg: 38 },
  { id: 'LEG', n: 'Stage leg set', cat: 'Staging', qty: 60, rate: 6, repl: 80, kg: 8 },
  { id: 'STEP', n: 'Stage steps', cat: 'Staging', qty: 8, rate: 20, repl: 260, kg: 22 },
  { id: 'RAIL', n: 'Guard rail', cat: 'Staging', qty: 24, rate: 8, repl: 140, kg: 9 },
  { id: 'SPK', n: 'Powered speaker', cat: 'Sound', qty: 16, rate: 45, repl: 900, kg: 19, el: 1 },
  { id: 'SUB', n: 'Subwoofer', cat: 'Sound', qty: 8, rate: 55, repl: 1100, kg: 36, el: 1 },
  { id: 'SST', n: 'Speaker stand', cat: 'Sound', qty: 16, rate: 5, repl: 60, kg: 5 },
  { id: 'MIC', n: 'Wireless mic', cat: 'Sound', qty: 16, rate: 35, repl: 480, kg: 1, el: 1 },
  { id: 'DSK', n: 'Sound desk', cat: 'Sound', qty: 5, rate: 60, repl: 1100, kg: 12, el: 1 },
  { id: 'PAR', n: 'LED uplighter', cat: 'Lighting', qty: 48, rate: 12, repl: 180, kg: 4, el: 1, pack: 6 },
  { id: 'MOV', n: 'Moving light', cat: 'Lighting', qty: 16, rate: 55, repl: 1600, kg: 22, el: 1 },
  { id: 'LST', n: 'Lighting stand', cat: 'Lighting', qty: 12, rate: 8, repl: 90, kg: 7 },
  { id: 'PRJ', n: 'Projector', cat: 'Screens', qty: 5, rate: 90, repl: 1800, kg: 9, el: 1 },
  { id: 'SCR', n: 'Projector screen', cat: 'Screens', qty: 5, rate: 40, repl: 350, kg: 14 },
  { id: 'CHR', n: 'Conference chair', cat: 'Seating', qty: 700, rate: 1.5, repl: 38, kg: 4.5, pack: 20, scale: 1 },
  { id: 'TBL', n: 'Folding table', cat: 'Seating', qty: 60, rate: 7, repl: 70, kg: 14, scale: 1 },
  { id: 'POS', n: 'Poseur table', cat: 'Seating', qty: 40, rate: 9, repl: 85, kg: 10, scale: 1 },
  { id: 'DRP', n: 'Drape bay, 3 m', cat: 'Drape', qty: 50, rate: 15, repl: 190, kg: 12 },
  { id: 'BRD', n: 'Display board', cat: 'Display', qty: 60, rate: 10, repl: 120, kg: 7 },
  { id: 'LEC', n: 'Lectern', cat: 'Display', qty: 4, rate: 30, repl: 380, kg: 18 },
  { id: 'CBL', n: 'Cable ramp', cat: 'Power', qty: 30, rate: 6, repl: 75, kg: 11 },
  { id: 'EXT', n: 'Power cable, 20 m', cat: 'Power', qty: 60, rate: 4, repl: 40, kg: 4, el: 1, pack: 5 }
];
const CATS = [...new Set(STOCK.map(s => s.cat))];
const ITEM = Object.fromEntries(STOCK.map(s => [s.id, s]));

/* electrical test dates, spread out so one or two are coming due */
const PAT = { SPK: [-150, 215], SUB: [-150, 215], MIC: [-90, 275], DSK: [-90, 275], PAR: [-352, 13], MOV: [-200, 165], PRJ: [-362, 3], EXT: [-120, 245] };

const CHECKS = [
  ['level', 'Stage is level and every leg is locked'],
  ['joint', 'Decks are tight together with no gaps'],
  ['steps', 'Steps are fixed and handrails are on'],
  ['rails', 'Guard rails on the back and sides'],
  ['edge', 'Front edge is taped so it can be seen'],
  ['cable', 'Cables are ramped or taped down'],
  ['drape', 'Drape is clear of exits and hot lights'],
  ['power', 'Client shown where the power shuts off'],
  ['load', 'Client told the weight limit'],
  ['move', 'Client told not to move legs, steps or rails']
];

const ck = (list, v) => Object.fromEntries(list.map(k => [k, { v }]));
const slot = (role, call, finish, who, st) => ({ role, call, finish, who: who || '', st: who ? (st || 'yes') : '' });

function seed() {
  const contacts = (venue, client) => [
    { role: 'Client', name: client || 'Name Surname', phone: '021 000 0000' },
    { role: 'Venue manager', name: 'Name Surname', phone: '021 000 0000' },
    { role: 'Venue electrician', name: 'Name Surname', phone: '021 000 0000' }
  ];
  const addr = ['Address line 1', 'Address line 2', 'Cork'];
  const jobs = [
    { id: 'J1', name: 'Winter ball', venue: 'Sample Hotel, ballroom', addr, date: D(0), to: D(1), guests: 420, plan: 'banquet', contacts: contacts(),
      times: [['07:30', 'Van leaves the store'], ['08:30', 'Load in', 'Rear yard, goods lift'], ['10:00', 'Stage and drape up'], ['13:00', 'Sound and lights'], ['17:00', 'Sound check'], ['18:00', 'Hand over to client'], ['19:30', 'Doors'], ['00:30', 'Finish'], ['01:00', 'Load out']],
      kit: { DECK: 12, LEG: 12, STEP: 2, RAIL: 6, SPK: 6, SUB: 4, SST: 4, MIC: 6, DSK: 1, PAR: 30, MOV: 8, POS: 12, DRP: 16, LEC: 1, CBL: 8, EXT: 14 },
      notes: ['Goods lift takes 2 decks at a time.', 'No noise in the yard after 23:00.', 'Park the van in the rear yard. Height limit 3.2 m.'],
      crew: [slot('Crew chief', '10:00', '18:30', 'C1'), slot('Sound tech', '13:00', '01:00', 'C3'), slot('Lighting tech', '12:00', '00:30', 'C5'), slot('Stagehand', '08:00', '16:00', 'C7'), slot('Stagehand', '08:00', '16:00', 'C8'), slot('Stagehand', '22:00', '02:30', 'C9'), slot('Stagehand', '22:00', '02:30', 'C10', 'asked'), slot('Driver', '07:30', '15:30', 'C12')],
      hand: { c: ck(['level', 'joint', 'steps', 'rails', 'edge', 'cable'], 'ok'), photos: [], limit: '', name: '', sig: '' },
      pack: { by: 'Name Surname', sent: D(-6), ack: { name: 'Name Surname', at: D(-5) + ' 11:20' } } },
    { id: 'J2', name: 'Product launch', venue: 'Sample Showroom', addr, date: D(2), to: D(2), guests: 120, plan: 'theatre', contacts: contacts(),
      times: [['06:30', 'Van leaves the store'], ['07:00', 'Load in', 'Side door'], ['08:30', 'Stage and screen up'], ['10:00', 'Sound check'], ['11:00', 'Hand over to client'], ['11:30', 'Doors'], ['15:00', 'Finish'], ['15:30', 'Load out']],
      kit: { DECK: 4, LEG: 4, STEP: 1, SPK: 2, SST: 2, MIC: 2, DSK: 1, PAR: 12, PRJ: 1, SCR: 1, CHR: 120, LEC: 1, CBL: 4, EXT: 8 },
      notes: ['Glass front. No fixings to the walls.', 'Floor is polished. Rubber feet on every leg.'],
      crew: [slot('Crew chief', '07:00', '17:00', 'C2'), slot('Sound tech', '08:00', '17:00', 'C4'), slot('Stagehand', '07:00', '12:00', 'C7'), slot('Driver', '06:30', '16:30')],
      hand: { c: {}, photos: [], limit: '', name: '', sig: '' }, pack: { by: 'Name Surname', sent: D(-1), ack: null } },
    { id: 'J3', name: 'Graduation', venue: 'Sample College, main hall', addr, date: D(4), to: D(5), guests: 600, plan: 'theatre', contacts: contacts(),
      times: [['07:30', 'Van leaves the store'], ['08:00', 'Load in', 'Double doors, east side'], ['11:00', 'Stage and drape up'], ['14:00', 'Seating out'], ['16:00', 'Sound check'], ['17:00', 'Hand over to client'], ['17:30', 'Doors'], ['20:30', 'Finish']],
      kit: { DECK: 24, LEG: 24, STEP: 2, RAIL: 8, SPK: 4, SST: 4, MIC: 8, DSK: 1, PAR: 18, PRJ: 2, SCR: 2, CHR: 600, DRP: 18, LEC: 2, CBL: 10, EXT: 15 },
      notes: ['Hall doors are 1.6 m wide. Bring decks in on their side.', 'Two ceremonies. Stage stays up overnight.'],
      crew: [slot('Crew chief', '08:00', '18:00', 'C1'), slot('Sound tech', '09:00', '21:00', 'C3'), slot('Lighting tech', '09:00', '21:00'), slot('Stagehand', '08:00', '16:00', 'C7'), slot('Stagehand', '08:00', '16:00', 'C8', 'asked'), slot('Stagehand', '08:00', '16:00', 'C11'), slot('Stagehand', '08:00', '16:00'), slot('Driver', '07:30', '15:30', 'C12')],
      hand: { c: {}, photos: [], limit: '', name: '', sig: '' }, pack: { by: '', sent: '', ack: null } },
    { id: 'J4', name: 'Business conference', venue: 'Sample Hotel, conference room', addr, date: D(5), to: D(5), guests: 180, plan: 'theatre', contacts: contacts(),
      times: [['06:30', 'Van leaves the store'], ['07:00', 'Load in', 'Goods entrance'], ['08:15', 'Sound check'], ['08:45', 'Hand over to client'], ['09:00', 'Doors'], ['17:00', 'Finish'], ['17:30', 'Load out']],
      kit: { DECK: 6, LEG: 6, STEP: 1, RAIL: 3, SPK: 4, SST: 4, MIC: 6, DSK: 1, PAR: 6, PRJ: 1, SCR: 1, CHR: 180, LEC: 1, CBL: 4, EXT: 10 },
      notes: ['Speakers need a clicker and a timer they can see.'],
      crew: [slot('Crew chief', '07:00', '18:30', 'C2'), slot('Sound tech', '07:00', '18:30', 'C4'), slot('Stagehand', '07:00', '10:00', 'C9'), slot('Stagehand', '16:30', '19:00', 'C10')],
      hand: { c: {}, photos: [], limit: '', name: '', sig: '' }, pack: { by: '', sent: '', ack: null } },
    { id: 'J5', name: 'Outdoor concert', venue: 'Sample Park', addr, date: D(9), to: D(10), guests: 2500, plan: 'outdoor', out: 1, contacts: contacts(),
      times: [['06:00', 'Vans leave the store'], ['07:00', 'Load in', 'North gate, trackway down'], ['12:00', 'Stage and rig up'], ['15:00', 'Sound check'], ['16:30', 'Hand over to client'], ['17:00', 'Gates'], ['22:30', 'Finish'], ['23:00', 'Load out']],
      kit: { DECK: 40, LEG: 40, STEP: 3, RAIL: 16, SPK: 12, SUB: 8, MIC: 12, DSK: 2, MOV: 16, CBL: 24, EXT: 40 },
      notes: ['Check the wind forecast at 06:00 and 12:00.', 'Generator is supplied by the client.'],
      crew: [slot('Crew chief', '07:00', '19:00', 'C1'), slot('Sound tech', '12:00', '00:00', 'C3', 'asked'), slot('Sound tech', '12:00', '00:00', 'C4', 'asked'), slot('Lighting tech', '10:00', '23:30', 'C5', 'asked'), slot('Lighting tech', '10:00', '23:30'), slot('Stagehand', '07:00', '15:00', 'C7', 'asked'), slot('Stagehand', '07:00', '15:00', 'C8', 'asked'), slot('Stagehand', '07:00', '15:00'), slot('Stagehand', '21:30', '02:00'), slot('Driver', '06:00', '14:00', 'C12', 'asked')],
      hand: { c: {}, photos: [], limit: '', name: '', sig: '' }, pack: { by: '', sent: '', ack: null } },
    { id: 'J6', name: 'School awards night', venue: 'Sample School, sports hall', addr, date: D(12), to: D(12), guests: 300, plan: 'theatre', contacts: contacts(),
      times: [['12:00', 'Load in', 'Hall door'], ['15:00', 'Sound check'], ['16:00', 'Hand over to client'], ['19:00', 'Doors'], ['21:30', 'Finish'], ['22:00', 'Load out']],
      kit: { DECK: 8, LEG: 8, STEP: 1, RAIL: 4, SPK: 2, SST: 2, MIC: 4, DSK: 1, PAR: 12, CHR: 300, DRP: 10, LEC: 1, CBL: 4, EXT: 10 },
      notes: ['Floor covering needed under the stage legs.'],
      crew: [slot('Crew chief', '12:00', '23:30'), slot('Sound tech', '13:00', '23:30'), slot('Stagehand', '12:00', '16:00'), slot('Stagehand', '21:00', '23:30')],
      hand: { c: {}, photos: [], limit: '', name: '', sig: '' }, pack: { by: '', sent: '', ack: null } }
  ];
  const past = [
    { id: 'P1', name: 'Spring graduation', venue: 'Sample College, main hall', addr, date: D(-337), guests: 560, plan: 'theatre', contacts: contacts(),
      times: jobs[2].times, kit: { DECK: 20, LEG: 20, STEP: 2, RAIL: 8, SPK: 4, SST: 4, MIC: 6, DSK: 1, PAR: 18, PRJ: 2, SCR: 2, CHR: 560, DRP: 16, LEC: 1, CBL: 10, EXT: 15 },
      notes: ['Hall doors are 1.6 m wide. Bring decks in on their side.', 'Only two sockets behind the stage. Bring the long cables.', 'Client asked for a second lectern on the day. Bring two.', 'Ran 40 minutes late. Book the crew to 21:30.'],
      crew: [['Crew chief', '08:00', '18:00', 'C1'], ['Sound tech', '09:00', '21:30', 'C3'], ['Lighting tech', '09:00', '21:30', 'C5'], ['Stagehand', '08:00', '16:00', 'C7'], ['Stagehand', '08:00', '16:00', 'C8'], ['Driver', '07:30', '15:30', 'C12']] },
    { id: 'P2', name: 'Summer ball', venue: 'Sample Hotel, ballroom', addr, date: D(-196), guests: 380, plan: 'banquet', contacts: contacts(),
      times: jobs[0].times, kit: { DECK: 12, LEG: 12, STEP: 2, RAIL: 6, SPK: 6, SUB: 4, SST: 4, MIC: 6, DSK: 1, PAR: 24, MOV: 8, POS: 10, DRP: 14, LEC: 1, CBL: 8, EXT: 15 },
      notes: ['Goods lift takes 2 decks at a time.', 'Band brought their own desk. Ask first this year.', 'No noise in the yard after 23:00.'],
      crew: [['Crew chief', '10:00', '18:30', 'C1'], ['Sound tech', '13:00', '01:00', 'C3'], ['Lighting tech', '12:00', '00:30', 'C5'], ['Stagehand', '08:00', '16:00', 'C7'], ['Stagehand', '22:00', '02:30', 'C9'], ['Driver', '07:30', '15:30', 'C12']] },
    { id: 'P3', name: 'Trade fair', venue: 'Sample Exhibition Centre', addr, date: D(-301), guests: 200, plan: 'theatre', contacts: contacts(),
      times: jobs[3].times, kit: { DECK: 4, LEG: 4, STEP: 1, SPK: 2, SST: 2, MIC: 2, DSK: 1, CHR: 80, TBL: 30, POS: 16, BRD: 48, CBL: 12, EXT: 20 },
      notes: ['Boards needed numbers on the back to match the stand plan.', 'Loading bay is booked by the half hour. Ring a week ahead.'],
      crew: [['Crew chief', '07:00', '18:30', 'C2'], ['Sound tech', '07:00', '18:30', 'C4'], ['Stagehand', '07:00', '12:00', 'C9'], ['Stagehand', '07:00', '12:00', 'C10']] },
    { id: 'P4', name: 'Sports awards', venue: 'Sample Club, function room', addr, date: D(-329), guests: 250, plan: 'banquet', contacts: contacts(),
      times: jobs[5].times, kit: { DECK: 8, LEG: 8, STEP: 1, RAIL: 4, SPK: 2, SST: 2, MIC: 4, DSK: 1, PAR: 18, PRJ: 1, SCR: 1, DRP: 8, LEC: 1, CBL: 6, EXT: 10 },
      notes: ['Low ceiling, 2.6 m. No tall stands.', 'Video needs sound from the laptop.'],
      crew: [['Crew chief', '12:00', '23:30', 'C2'], ['Sound tech', '13:00', '23:30', 'C4'], ['Stagehand', '12:00', '16:00', 'C8']] }
  ];
  const cust = (org) => ({ org, name: 'Name Surname', phone: '021 000 0000', email: 'name@example.com' });
  const hires = [
    { id: 'H1046', st: 'new', cust: cust('Sample School'), from: D(3), to: D(5), slot: '10:00', kit: { DECK: 8, LEG: 8, STEP: 2, SPK: 2, SST: 2 }, signed: D(0) + ' 08:42', name: 'Name Surname', note: 'School play. We have our own lights.' },
    { id: 'H1045', st: 'ready', cust: cust('Sample Theatre Group'), from: D(0), to: D(2), slot: '14:00', kit: { PAR: 12, LST: 4, DSK: 1, EXT: 5 }, signed: D(-2) + ' 16:05', name: 'Name Surname', note: '' },
    { id: 'H1044', st: 'out', cust: cust('Sample Community Hall'), from: D(-3), to: D(0), slot: '09:30', kit: { DRP: 6, SPK: 2, SST: 2, MIC: 4 }, signed: D(-6) + ' 12:31', name: 'Name Surname', note: '',
      co: { n: { DRP: 6, SPK: 2, SST: 2, MIC: 4 }, photos: { SPK: ['ex:Powered speaker'], MIC: ['ex:Wireless mic'] }, at: D(-3) + ' 09:38', name: 'Name Surname', sig: '' } },
    { id: 'H1042', st: 'out', cust: cust('Sample Sports Club'), from: D(-5), to: D(-1), slot: '11:00', kit: { POS: 10, CHR: 40 }, signed: D(-9) + ' 10:15', name: 'Name Surname', note: '',
      co: { n: { POS: 10, CHR: 40 }, photos: { POS: ['ex:Poseur table'] }, at: D(-5) + ' 11:12', name: 'Name Surname', sig: '' } },
    { id: 'H1039', st: 'back', cust: cust('Sample Parents Association'), from: D(-12), to: D(-10), slot: '15:00', kit: { SPK: 2, SST: 2, MIC: 2, CHR: 60 }, signed: D(-15) + ' 09:02', name: 'Name Surname', note: '',
      co: { n: { SPK: 2, SST: 2, MIC: 2, CHR: 60 }, photos: { SST: ['ex:Speaker stand'] }, at: D(-12) + ' 15:06', name: 'Name Surname', sig: '' },
      ret: { back: { SPK: 2, SST: 2, MIC: 2, CHR: 58 }, dam: { SST: 1 }, fee: { SST: 25 }, photos: { SST: ['ex:Bent leg'] }, why: { SST: 'Leg bent. Repairable.' }, at: D(-10) + ' 16:20' } }
  ];
  const crew = [
    ['C1', 'Crew chief 1', ['Crew chief', 'Stagehand']], ['C2', 'Crew chief 2', ['Crew chief', 'Driver']],
    ['C3', 'Sound tech 1', ['Sound tech']], ['C4', 'Sound tech 2', ['Sound tech', 'Stagehand']],
    ['C5', 'Lighting tech 1', ['Lighting tech']], ['C6', 'Lighting tech 2', ['Lighting tech', 'Stagehand']],
    ['C7', 'Stagehand 1', ['Stagehand']], ['C8', 'Stagehand 2', ['Stagehand']], ['C9', 'Stagehand 3', ['Stagehand']],
    ['C10', 'Stagehand 4', ['Stagehand', 'Driver']], ['C11', 'Stagehand 5', ['Stagehand']], ['C12', 'Driver 1', ['Driver', 'Stagehand']]
  ].map(([id, n, skills]) => ({ id, n, skills, off: [] }));
  crew[5].off = [D(1), D(2), D(3)];
  crew[8].off = [D(3), D(4)];
  crew[10].off = [D(9), D(10)];
  return { v: 3, made: TODAY, jobs, past, hires, crew, next: 1047, nextJob: 7 };
}
