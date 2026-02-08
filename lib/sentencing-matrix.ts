import type { OffenceGuideline, GuiltyPleaOption } from './types';

/**
 * Sentencing Council Definitive Guideline: Theft - General
 * Theft Act 1968, s.1 - Maximum 7 years custody
 *
 * Matrix: Culpability (High/Medium/Lesser) x Harm (Category 1-4)
 * Starting points and ranges from Sentencing Council guidelines.
 */
export const theftGeneral: OffenceGuideline = {
  id: 'theft-general',
  name: 'Theft - General',
  act: 'Theft Act 1968, s.1',
  maxSentenceMonths: 84, // 7 years

  culpabilityOptions: [
    {
      value: 'high',
      label: 'High',
      description: 'Sophisticated planning, abuse of trust, targeting vulnerable victim, use of force/threats',
    },
    {
      value: 'medium',
      label: 'Medium',
      description: 'Some planning, or cases not falling within high or lesser culpability',
    },
    {
      value: 'lesser',
      label: 'Lesser',
      description: 'Impulsive action, little or no planning, mental disorder reducing culpability',
    },
  ],

  harmOptions: [
    {
      value: '1',
      label: 'Category 1',
      description: 'Loss > \u00a3100,000, or \u00a310k\u2013\u00a3100k with significant additional harm',
    },
    {
      value: '2',
      label: 'Category 2',
      description: 'Loss \u00a310,000\u2013\u00a3100,000, or \u00a3500\u2013\u00a310k with significant additional harm',
    },
    {
      value: '3',
      label: 'Category 3',
      description: 'Loss \u00a3500\u2013\u00a310,000, or < \u00a3500 with significant additional harm',
    },
    {
      value: '4',
      label: 'Category 4',
      description: 'Loss < \u00a3500 with little or no additional harm',
    },
  ],

  categories: {
    // --- High Culpability ---
    'high-1': {
      label: 'Category 1A',
      startingPointMonths: 60, // 5 years
      rangeText: '2 years 6 months – 6 years custody',
      rangeLowMonths: 30,
      rangeHighMonths: 72,
    },
    'high-2': {
      label: 'Category 2A',
      startingPointMonths: 36, // 3 years
      rangeText: '1 year 6 months – 4 years custody',
      rangeLowMonths: 18,
      rangeHighMonths: 48,
    },
    'high-3': {
      label: 'Category 3A',
      startingPointMonths: 18, // 18 months
      rangeText: 'High level community order – 2 years 6 months custody',
      rangeLowMonths: 0,
      rangeHighMonths: 30,
    },
    'high-4': {
      label: 'Category 4A',
      startingPointMonths: 6, // 6 months (Band D fine – 1 year custody)
      rangeText: 'Band D fine – 1 year custody',
      rangeLowMonths: 0,
      rangeHighMonths: 12,
    },

    // --- Medium Culpability ---
    'medium-1': {
      label: 'Category 1B',
      startingPointMonths: 36, // 3 years
      rangeText: '1 year 6 months – 4 years custody',
      rangeLowMonths: 18,
      rangeHighMonths: 48,
    },
    'medium-2': {
      label: 'Category 2B',
      startingPointMonths: 18, // 18 months
      rangeText: 'Low level community order – 2 years custody',
      rangeLowMonths: 0,
      rangeHighMonths: 24,
    },
    'medium-3': {
      label: 'Category 3B',
      startingPointMonths: 6, // 6 months (medium community order – 1 year)
      rangeText: 'Medium level community order – 1 year custody',
      rangeLowMonths: 0,
      rangeHighMonths: 12,
    },
    'medium-4': {
      label: 'Category 4B',
      startingPointMonths: 2, // Band B fine (low end non-custodial)
      rangeText: 'Discharge – Band C fine',
      rangeLowMonths: 0,
      rangeHighMonths: 0,
    },

    // --- Lesser Culpability ---
    'lesser-1': {
      label: 'Category 1C',
      startingPointMonths: 18, // 18 months
      rangeText: 'High level community order – 2 years 6 months custody',
      rangeLowMonths: 0,
      rangeHighMonths: 30,
    },
    'lesser-2': {
      label: 'Category 2C',
      startingPointMonths: 6, // 6 months (medium community order – 1 year)
      rangeText: 'Low level community order – 1 year custody',
      rangeLowMonths: 0,
      rangeHighMonths: 12,
    },
    'lesser-3': {
      label: 'Category 3C',
      startingPointMonths: 2, // Band B fine
      rangeText: 'Discharge – Medium level community order',
      rangeLowMonths: 0,
      rangeHighMonths: 0,
    },
    'lesser-4': {
      label: 'Category 4C',
      startingPointMonths: 0, // Discharge
      rangeText: 'Discharge',
      rangeLowMonths: 0,
      rangeHighMonths: 0,
    },
  },

  aggravatingFactors: [
    // Statutory
    {
      id: 'prev-convictions',
      label: 'Previous convictions',
      statutory: true,
      typicalAdjustmentMonths: 3,
      description: 'Previous convictions, having regard to the nature and relevance to the current offence',
    },
    {
      id: 'on-bail',
      label: 'Offence committed on bail',
      statutory: true,
      typicalAdjustmentMonths: 2,
      description: 'Offence committed whilst on bail for other offences',
    },
    {
      id: 'hostility',
      label: 'Offence motivated by hostility',
      statutory: true,
      typicalAdjustmentMonths: 3,
      description: 'Motivated by hostility based on race, religion, disability, sexual orientation or transgender identity',
    },

    // Other aggravating
    {
      id: 'planning',
      label: 'Planning / sophisticated nature',
      statutory: false,
      typicalAdjustmentMonths: 2,
      description: 'Significant degree of planning or sophistication',
    },
    {
      id: 'vulnerable-victim',
      label: 'Targeting vulnerable victim',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Deliberately targeting a vulnerable victim',
    },
    {
      id: 'abuse-of-trust',
      label: 'Abuse of position of trust',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Abuse of position of trust or authority',
    },
    {
      id: 'domestic-context',
      label: 'Domestic context',
      statutory: false,
      typicalAdjustmentMonths: 2,
      description: 'Commission of offence in a domestic context',
    },
    {
      id: 'group-offence',
      label: 'Part of a group',
      statutory: false,
      typicalAdjustmentMonths: 2,
      description: 'Offence committed as part of a group',
    },
    {
      id: 'conceal-evidence',
      label: 'Attempts to conceal/dispose of evidence',
      statutory: false,
      typicalAdjustmentMonths: 1,
      description: 'Steps taken to conceal or dispose of evidence',
    },
    {
      id: 'high-value',
      label: 'High value goods targeted',
      statutory: false,
      typicalAdjustmentMonths: 2,
      description: 'High value goods targeted, even if not reflected in harm category',
    },
    {
      id: 'tics',
      label: 'Offences taken into consideration (TICs)',
      statutory: false,
      typicalAdjustmentMonths: 2,
      description: 'Other offences taken into consideration',
    },
  ],

  mitigatingFactors: [
    {
      id: 'no-prev-convictions',
      label: 'No previous convictions',
      statutory: false,
      typicalAdjustmentMonths: 2,
      description: 'No previous convictions or no relevant/recent convictions',
    },
    {
      id: 'remorse',
      label: 'Remorse',
      statutory: false,
      typicalAdjustmentMonths: 2,
      description: 'Genuine remorse demonstrated',
    },
    {
      id: 'good-character',
      label: 'Good character',
      statutory: false,
      typicalAdjustmentMonths: 1,
      description: 'Good character and/or exemplary conduct',
    },
    {
      id: 'medical',
      label: 'Serious medical condition',
      statutory: false,
      typicalAdjustmentMonths: 2,
      description: 'Serious medical conditions requiring urgent, intensive or long-term treatment',
    },
    {
      id: 'age-maturity',
      label: 'Age and/or lack of maturity',
      statutory: false,
      typicalAdjustmentMonths: 2,
      description: 'Age and/or lack of maturity where it affects the responsibility of the offender',
    },
    {
      id: 'mental-disorder',
      label: 'Mental disorder or learning disability',
      statutory: false,
      typicalAdjustmentMonths: 2,
      description: 'Mental disorder or learning disability where linked to the commission of the offence',
    },
    {
      id: 'sole-carer',
      label: 'Sole or primary carer',
      statutory: false,
      typicalAdjustmentMonths: 1,
      description: 'Sole or primary carer for dependent relatives',
    },
    {
      id: 'address-addiction',
      label: 'Determination to address addiction',
      statutory: false,
      typicalAdjustmentMonths: 1,
      description: 'Determination and/or demonstration of steps taken to address addiction or offending behaviour',
    },
  ],
};

/**
 * Sentencing Council Definitive Guideline: Aggravated Burglary
 * Theft Act 1968, s.10 - Maximum Life imprisonment
 *
 * Matrix: Culpability A/B/C x Harm (Category 1-3)
 * Starting points and ranges from Sentencing Council guidelines.
 * Offence range: 1-13 years custody.
 */
export const aggravatedBurglary: OffenceGuideline = {
  id: 'aggravated-burglary',
  name: 'Aggravated Burglary',
  act: 'Theft Act 1968, s.10',
  maxSentenceMonths: 156, // 13 years (top of offence range; statutory max is life)
  maxSentenceText: 'Life imprisonment (offence range: 1\u201313 years)',

  culpabilityOptions: [
    {
      value: 'high',
      label: 'A \u2013 High',
      description: 'Targeting of vulnerable victim; significant degree of planning or organisation',
    },
    {
      value: 'medium',
      label: 'B \u2013 Medium',
      description: 'Some degree of planning or organisation; cases falling between A and C',
    },
    {
      value: 'lesser',
      label: 'C \u2013 Lower',
      description: 'Involved through coercion, intimidation or exploitation; mental disorder or learning disability linked to offence',
    },
  ],

  harmOptions: [
    {
      value: '1',
      label: 'Category 1',
      description: 'Violence used or serious violence threatened; substantial physical/psychological injury; person present; substantial loss; soiling/extensive damage; public disorder context',
    },
    {
      value: '2',
      label: 'Category 2',
      description: 'Violence threatened but not used; moderate physical/psychological injury; moderate property loss or damage',
    },
    {
      value: '3',
      label: 'Category 3',
      description: 'No violence used or threatened; limited physical/psychological injury or impact',
    },
  ],

  categories: {
    // --- Culpability A (High) ---
    'high-1': {
      label: 'Category 1A',
      startingPointMonths: 120, // 10 years
      rangeText: '9\u201313 years\u2019 custody',
      rangeLowMonths: 108,
      rangeHighMonths: 156,
    },
    'high-2': {
      label: 'Category 2A',
      startingPointMonths: 96, // 8 years
      rangeText: '6\u201311 years\u2019 custody',
      rangeLowMonths: 72,
      rangeHighMonths: 132,
    },
    'high-3': {
      label: 'Category 3A',
      startingPointMonths: 72, // 6 years
      rangeText: '4\u20139 years\u2019 custody',
      rangeLowMonths: 48,
      rangeHighMonths: 108,
    },

    // --- Culpability B (Medium) ---
    'medium-1': {
      label: 'Category 1B',
      startingPointMonths: 96, // 8 years
      rangeText: '6\u201311 years\u2019 custody',
      rangeLowMonths: 72,
      rangeHighMonths: 132,
    },
    'medium-2': {
      label: 'Category 2B',
      startingPointMonths: 72, // 6 years
      rangeText: '4\u20139 years\u2019 custody',
      rangeLowMonths: 48,
      rangeHighMonths: 108,
    },
    'medium-3': {
      label: 'Category 3B',
      startingPointMonths: 48, // 4 years
      rangeText: '2\u20136 years\u2019 custody',
      rangeLowMonths: 24,
      rangeHighMonths: 72,
    },

    // --- Culpability C (Lower) ---
    'lesser-1': {
      label: 'Category 1C',
      startingPointMonths: 72, // 6 years
      rangeText: '4\u20139 years\u2019 custody',
      rangeLowMonths: 48,
      rangeHighMonths: 108,
    },
    'lesser-2': {
      label: 'Category 2C',
      startingPointMonths: 48, // 4 years
      rangeText: '2\u20136 years\u2019 custody',
      rangeLowMonths: 24,
      rangeHighMonths: 72,
    },
    'lesser-3': {
      label: 'Category 3C',
      startingPointMonths: 24, // 2 years
      rangeText: '1\u20134 years\u2019 custody',
      rangeLowMonths: 12,
      rangeHighMonths: 48,
    },
  },

  aggravatingFactors: [
    // Statutory
    {
      id: 'ab-prev-convictions',
      label: 'Previous convictions',
      statutory: true,
      typicalAdjustmentMonths: 6,
      description: 'Previous convictions, having regard to the nature and relevance to the current offence',
    },
    {
      id: 'ab-on-bail',
      label: 'Offence committed whilst on bail',
      statutory: true,
      typicalAdjustmentMonths: 3,
      description: 'Offence committed whilst on bail for other offences',
    },
    {
      id: 'ab-hostility',
      label: 'Offence motivated by hostility',
      statutory: true,
      typicalAdjustmentMonths: 6,
      description: 'Motivated by hostility based on race, religion, disability, sexual orientation or transgender identity',
    },

    // Other aggravating
    {
      id: 'ab-face-covering',
      label: 'Face covering or disguise',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Face covering or disguise used during offence',
    },
    {
      id: 'ab-dwelling',
      label: 'Committed in a dwelling',
      statutory: false,
      typicalAdjustmentMonths: 6,
      description: 'Offence committed in a dwelling',
    },
    {
      id: 'ab-child-present',
      label: 'Child present during offence',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Child at home or present during commission of offence',
    },
    {
      id: 'ab-night',
      label: 'Committed at night',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Offence committed at night',
    },
    {
      id: 'ab-restraint',
      label: 'Restraint, detention or degradation',
      statutory: false,
      typicalAdjustmentMonths: 6,
      description: 'Restraint, detention, or degradation of victim',
    },
    {
      id: 'ab-victim-compelled',
      label: 'Victim compelled to leave home',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Victim compelled to leave their home',
    },
    {
      id: 'ab-group',
      label: 'Part of a group',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Offence committed as part of a group',
    },
    {
      id: 'ab-prevent-reporting',
      label: 'Steps to prevent reporting',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Steps taken to prevent victim reporting or obtaining assistance',
    },
    {
      id: 'ab-on-licence',
      label: 'Committed on licence',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Offence committed whilst on licence or post-sentence supervision',
    },
    {
      id: 'ab-alcohol-drugs',
      label: 'Under influence of alcohol/drugs',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Commission of offence under the influence of alcohol or drugs',
    },
    {
      id: 'ab-tics',
      label: 'Offences taken into consideration (TICs)',
      statutory: false,
      typicalAdjustmentMonths: 6,
      description: 'Other offences taken into consideration',
    },
  ],

  mitigatingFactors: [
    {
      id: 'ab-nothing-stolen',
      label: 'Nothing stolen or low value',
      statutory: false,
      typicalAdjustmentMonths: 6,
      description: 'Nothing stolen or only low-value property taken',
    },
    {
      id: 'ab-reparation',
      label: 'Voluntary reparation',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Voluntary reparation made to those affected',
    },
    {
      id: 'ab-subordinate-role',
      label: 'Subordinate role in group',
      statutory: false,
      typicalAdjustmentMonths: 6,
      description: 'Lesser or subordinate role if committed as part of a group',
    },
    {
      id: 'ab-no-prev-convictions',
      label: 'No previous convictions',
      statutory: false,
      typicalAdjustmentMonths: 6,
      description: 'No previous convictions or no relevant/recent convictions',
    },
    {
      id: 'ab-remorse',
      label: 'Remorse',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Genuine remorse demonstrated',
    },
    {
      id: 'ab-good-character',
      label: 'Good character',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Good character and/or exemplary conduct',
    },
    {
      id: 'ab-address-addiction',
      label: 'Determination to address addiction',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Determination and/or demonstration of steps taken to address addiction or offending behaviour',
    },
    {
      id: 'ab-medical',
      label: 'Serious medical condition',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Physical disability or serious medical conditions requiring treatment',
    },
    {
      id: 'ab-mental-disorder',
      label: 'Mental disorder or learning disability',
      statutory: false,
      typicalAdjustmentMonths: 6,
      description: 'Mental disorder or learning disability where not linked to offence',
    },
    {
      id: 'ab-age-maturity',
      label: 'Age and/or lack of maturity',
      statutory: false,
      typicalAdjustmentMonths: 6,
      description: 'Age and/or lack of maturity where it affects the responsibility of the offender',
    },
    {
      id: 'ab-sole-carer',
      label: 'Sole or primary carer',
      statutory: false,
      typicalAdjustmentMonths: 3,
      description: 'Sole or primary carer for dependent relatives',
    },
  ],
};

/** Available offences in the prototype */
export const offenceGuidelines: Record<string, OffenceGuideline> = {
  'theft-general': theftGeneral,
  'aggravated-burglary': aggravatedBurglary,
};

/** Guilty plea reduction options per Sentencing Council guidance */
export const guiltyPleaOptions: GuiltyPleaOption[] = [
  {
    percent: 0,
    label: 'No guilty plea',
    description: 'After trial / no reduction',
  },
  {
    percent: 33,
    label: 'First stage of proceedings',
    description: '1/3 reduction (33%)',
  },
  {
    percent: 25,
    label: 'After trial date set',
    description: '1/4 reduction (25%)',
  },
  {
    percent: 10,
    label: 'First day of trial',
    description: '1/10 reduction (10%)',
  },
];
