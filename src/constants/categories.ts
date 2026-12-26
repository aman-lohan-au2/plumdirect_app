import { AppIcon, AppIcons } from '../theme';

// ── Categories and the questions each one asks ──────────────────────────

export type COption = {
  label: string;
  hint?: string;
  /** What the server stores, when it differs from the label. */
  value?: string;
};

export type CQuestion = { id: string; title: string; help?: string; options: COption[] };

export type CCategory = {
  /** Matches CATEGORIES in plumbdirect_backend/src/constants/rules.ts. */
  id: string;
  name: string;
  icon: AppIcon;
  blurb: string;
  headlineHint: string;
  questions: CQuestion[];
  gas?: boolean;
};

const o = (label: string, hint?: string, value?: string): COption => ({ label, hint, value });
const q = (id: string, title: string, options: COption[], help?: string): CQuestion => ({ id, title, options, help });

/** An answer that means "stop, this is dangerous" rather than "post a job". */
export const GAS_LEAK_ANSWER = 'I can smell gas';

export const URGENCY_QUESTION = q('urgency', 'How soon do you need a plumber?', [
  o('Emergency, today', 'Sent straight to plumbers who do emergency call-outs', 'emergency'),
  o('Within 2 days', undefined, 'twoDays'),
  o('Within 2 weeks', undefined, 'twoWeeks'),
  o("I'm flexible", undefined, 'flexible'),
]);

export const PROPERTY_QUESTION = q('property', 'What type of property is it?', [
  o('House'),
  o('Flat or apartment'),
  o('Business premises'),
]);

export const CATEGORIES: CCategory[] = [
  {
    id: 'leaks',
    name: 'Leaks & burst pipes',
    icon: AppIcons.catLeaks,
    blurb: 'Dripping, spraying or hidden leaks',
    headlineHint: 'E.g. Leak under the kitchen sink',
    questions: [
      q('where', 'Where is the leak?', [
        o('Under a sink or basin'),
        o('From a pipe in a wall, floor or ceiling'),
        o('Around the toilet, bath or shower'),
        o('From the boiler, tank or cylinder'),
        o("I'm not sure where it's coming from"),
      ]),
      q('flow', 'Is water still escaping?', [
        o("Yes, and I can't stop it", 'Turn off your stopcock if you can. It is usually under the kitchen sink.'),
        o('Yes, but slowly'),
        o("No, I've turned the water off"),
      ]),
    ],
  },
  {
    id: 'drains',
    name: 'Blocked drains & toilets',
    icon: AppIcons.catDrains,
    blurb: 'Toilets, sinks, showers and outside drains',
    headlineHint: 'E.g. Blocked toilet in upstairs bathroom',
    questions: [
      q('what', "What's blocked?", [
        o('Toilet'),
        o('Sink or basin'),
        o('Shower or bath'),
        o('Outside drain or manhole'),
        o('More than one of these'),
      ]),
      q('severity', 'How bad is it?', [o('Completely blocked'), o('Draining slowly'), o('Smelling or gurgling')]),
    ],
  },
  {
    id: 'boilers',
    name: 'Boilers & heating',
    icon: AppIcons.catBoilers,
    blurb: 'Repairs, services and new boilers',
    headlineHint: 'E.g. Boiler losing pressure',
    gas: true,
    questions: [
      q('need', 'What do you need?', [
        o('Boiler repair', 'No heating, no hot water, error code or losing pressure'),
        o('Annual boiler service'),
        o('New boiler fitted'),
        o('Power flush of the heating system'),
        o('Other heating work'),
      ]),
      q('type', 'What type of boiler do you have?', [
        o('Combi', 'Heats water on demand, no hot water tank'),
        o('System', 'Has a hot water cylinder, no tank in the loft'),
        o('Regular', 'Has a cylinder and a tank in the loft'),
        o("I'm not sure"),
      ]),
    ],
  },
  {
    id: 'bathrooms',
    name: 'Bathrooms & showers',
    icon: AppIcons.catBathrooms,
    blurb: 'Refits, new suites and shower installs',
    headlineHint: 'E.g. New shower fitted in en-suite',
    questions: [
      q('work', 'What work are you looking for?', [
        o('Full bathroom refit', 'New suite, tiling, flooring and everything else'),
        o('Replace the suite only', 'Bath, toilet and basin, no tiling'),
        o('Install or replace a shower'),
        o('Small repair', 'E.g. reseal a bath, fix a shower head'),
      ]),
      q('room', 'Which room?', [o('Main bathroom'), o('En-suite'), o('Downstairs toilet'), o('Wet room')]),
    ],
  },
  {
    id: 'taps',
    name: 'Taps, sinks & toilets',
    icon: AppIcons.catTaps,
    blurb: 'Fix or fit taps, toilets and basins',
    headlineHint: 'E.g. Replace kitchen mixer tap',
    questions: [
      q('need', 'What needs doing?', [
        o('Fix a dripping tap'),
        o('Replace a tap'),
        o('Fix a running or broken toilet'),
        o('Fit a new toilet'),
        o('Fit a new sink or basin'),
      ]),
      q('parts', 'Who is supplying the parts?', [
        o("I've already bought them"),
        o('The plumber should supply them'),
        o("Not needed, it's a repair"),
      ]),
    ],
  },
  {
    id: 'radiators',
    name: 'Radiators',
    icon: AppIcons.catRadiators,
    blurb: 'Cold, noisy, new or moved radiators',
    headlineHint: 'E.g. Two radiators not heating up',
    questions: [
      q('need', 'What do you need?', [
        o("Radiator isn't heating up"),
        o('Replace a radiator'),
        o('Move or add a radiator'),
        o('Fit thermostatic valves (TRVs)'),
      ]),
      q('count', 'How many radiators?', [o('1'), o('2 or 3'), o('4 or more')]),
    ],
  },
  {
    id: 'pressure',
    name: 'Water pressure & pipework',
    icon: AppIcons.catPressure,
    blurb: 'Low pressure, noisy pipes, new pipes',
    headlineHint: 'E.g. Low water pressure upstairs',
    questions: [
      q('need', "What's the problem?", [
        o('Low water pressure'),
        o('Noisy or banging pipes'),
        o('Frozen pipes'),
        o('New pipework or move pipes', 'E.g. for a kitchen or bathroom renovation'),
      ]),
    ],
  },
  {
    id: 'hotwater',
    name: 'Hot water & cylinders',
    icon: AppIcons.catHotWater,
    blurb: 'No hot water, immersions and tanks',
    headlineHint: 'E.g. No hot water from cylinder',
    questions: [
      q('need', 'What do you need?', [
        o('No hot water at all'),
        o('Immersion heater not working'),
        o('Replace a hot water cylinder'),
        o('Unvented cylinder service'),
      ]),
    ],
  },
  {
    id: 'kitchen',
    name: 'Kitchen & appliances',
    icon: AppIcons.catKitchen,
    blurb: 'Sinks, washing machines, dishwashers',
    headlineHint: 'E.g. Plumb in a new dishwasher',
    questions: [
      q('need', 'What needs doing?', [
        o('Plumb in a washing machine or dishwasher'),
        o('Fit a kitchen sink'),
        o('Fix a leaking waste pipe or trap'),
        o('Fit a water filter or softener'),
      ]),
    ],
  },
  {
    id: 'outside',
    name: 'Outside taps & drains',
    icon: AppIcons.catOutside,
    blurb: 'Outside taps, gullies and garden pipes',
    headlineHint: 'E.g. Fit an outside tap',
    questions: [
      q('need', 'What needs doing?', [
        o('Fit a new outside tap'),
        o('Fix an outside tap'),
        o('Clear an outside drain or gully'),
        o('Garden water supply or hose point'),
      ]),
    ],
  },
  {
    id: 'gas',
    name: 'Gas appliances',
    icon: AppIcons.catGas,
    blurb: 'Gas Safe registered work only',
    headlineHint: 'E.g. Gas safety certificate for a rental',
    gas: true,
    questions: [
      q('need', 'What do you need?', [
        o(GAS_LEAK_ANSWER),
        o('Fit or move a gas cooker or hob'),
        o('Gas fire service or repair'),
        o('Gas safety certificate (CP12)', 'For landlords'),
      ]),
    ],
  },
  {
    id: 'other',
    name: 'Something else',
    icon: AppIcons.catOther,
    blurb: "Not listed? Describe it and we'll match you",
    headlineHint: 'E.g. Fit a water meter',
    questions: [
      q('kind', 'What kind of job is it?', [
        o('A repair'),
        o('Fitting something new'),
        o('An inspection or a quote'),
        o("I'm not sure"),
      ]),
    ],
  },
];

export function categoryByName(name: string): CCategory | undefined {
  return CATEGORIES.find((c) => c.name === name);
}

export function categoryById(id: string): CCategory | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
