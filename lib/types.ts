// Sentencing Calculator - Type Definitions

// --- Enums & Literal Types ---

export type Culpability = 'high' | 'medium' | 'lesser';

export type HarmCategory = '1' | '2' | '3' | '4';

/** Matrix key: culpability-harm, e.g. "high-1", "lesser-4" */
export type CategoryKey = `${Culpability}-${HarmCategory}`;

/** Guilty plea reduction percentages based on timing */
export type GuiltyPleaPercent = 0 | 10 | 25 | 33;

export type WizardStep = 1 | 2 | 3 | 4;

// --- Sentencing Matrix Types ---

/** A single cell in the culpability x harm matrix */
export interface CategoryEntry {
  label: string; // e.g. "Category 1A"
  startingPointMonths: number;
  rangeText: string; // e.g. "2 years 6 months - 6 years custody"
  rangeLowMonths: number;
  rangeHighMonths: number;
}

/** An aggravating or mitigating factor from the guidelines */
export interface Factor {
  id: string;
  label: string;
  statutory: boolean; // statutory aggravating factors have special status
  typicalAdjustmentMonths: number;
  description: string;
}

/** A selected factor with its applied adjustment (may differ from typical) */
export interface AppliedFactor {
  id: string;
  label: string;
  adjustmentMonths: number;
}

/** Culpability option as defined in the guideline for this offence */
export interface CulpabilityOption {
  value: Culpability;
  label: string;
  description: string;
}

/** Harm category option as defined in the guideline for this offence */
export interface HarmOption {
  value: HarmCategory;
  label: string;
  description: string;
}

/** Full guideline definition for a single offence type */
export interface OffenceGuideline {
  id: string;
  name: string; // e.g. "Theft - General"
  act: string; // e.g. "Theft Act 1968, s.1"
  maxSentenceMonths: number;
  maxSentenceText?: string; // override display, e.g. "Life imprisonment"
  culpabilityOptions: CulpabilityOption[];
  harmOptions: HarmOption[];
  categories: Partial<Record<CategoryKey, CategoryEntry>>;
  aggravatingFactors: Factor[];
  mitigatingFactors: Factor[];
}

// --- Wizard State ---

/** State for the current offence being sentenced */
export interface SentencingState {
  currentStep: WizardStep;
  offenceId: string | null;
  culpability: Culpability | null;
  harm: HarmCategory | null;
  categoryKey: CategoryKey | null;
  startingPoint: CategoryEntry | null;
  aggravatingFactors: AppliedFactor[];
  mitigatingFactors: AppliedFactor[];
  adjustedMonths: number;
  guiltyPleaPercent: GuiltyPleaPercent;
  finalMonths: number;
}

// --- Basket Types ---

/** Details of how a sentence was calculated, for transparency */
export interface SentenceDetails {
  offenceId: string;
  offenceName: string;
  culpability: Culpability;
  harm: HarmCategory;
  categoryLabel: string;
  startingPointMonths: number;
  rangeText: string;
  aggravatingFactors: AppliedFactor[];
  mitigatingFactors: AppliedFactor[];
  adjustedMonths: number;
  guiltyPleaPercent: GuiltyPleaPercent;
  finalMonths: number;
}

/** A sentenced offence in the basket */
export interface BasketItem {
  id: string; // unique id for this basket entry
  details: SentenceDetails;
  concurrent: boolean; // true = concurrent, false = consecutive
}

/** Result of totality calculation across all basket items */
export interface TotalityResult {
  concurrentMaxMonths: number; // max of all concurrent sentences
  consecutiveTotalMonths: number; // sum of all consecutive sentences
  totalEffectiveMonths: number; // concurrent max + consecutive total
  warnings: TotalityWarning[];
}

export interface TotalityWarning {
  type: 'exceeds-double-lead' | 'exceeds-statutory-max';
  message: string;
}

// --- Guilty Plea Options ---

export interface GuiltyPleaOption {
  percent: GuiltyPleaPercent;
  label: string;
  description: string;
}

// --- Release Date Calculation ---

/** Result of calculating a release date from a sentence in months */
export interface ReleaseDateResult {
  startDate: Date;
  releaseDate: Date;
  totalDays: number;
  breakdown: {
    years: number;
    months: number;
    weeks: number;
    days: number;
  };
  /** Step-by-step explanation of how the date was calculated */
  explanationSteps: string[];
}
