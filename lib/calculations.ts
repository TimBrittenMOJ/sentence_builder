import type {
  Culpability,
  HarmCategory,
  CategoryKey,
  CategoryEntry,
  AppliedFactor,
  GuiltyPleaPercent,
  BasketItem,
  TotalityResult,
  TotalityWarning,
  ReleaseDateResult,
} from './types';
import { offenceGuidelines } from './sentencing-matrix';

/**
 * Build the matrix key from culpability and harm selections.
 */
export function buildCategoryKey(culpability: Culpability, harm: HarmCategory): CategoryKey {
  return `${culpability}-${harm}`;
}

/**
 * Look up the starting point from the sentencing matrix.
 * Returns the category entry (starting point, range, label) or null if not found.
 */
export function getStartingPoint(
  offenceId: string,
  culpability: Culpability,
  harm: HarmCategory
): CategoryEntry | null {
  const guideline = offenceGuidelines[offenceId];
  if (!guideline) return null;

  const key = buildCategoryKey(culpability, harm);
  return guideline.categories[key] ?? null;
}

/**
 * Calculate the adjusted sentence after applying aggravating and mitigating factors.
 *
 * Formula: base + sum(aggravating) - sum(mitigating), minimum 0
 *
 * Aggravating factors increase the sentence; mitigating factors decrease it.
 * The result cannot go below 0 months.
 */
export function calculateAdjusted(
  baseMonths: number,
  aggravatingFactors: AppliedFactor[],
  mitigatingFactors: AppliedFactor[]
): number {
  const aggTotal = aggravatingFactors.reduce((sum, f) => sum + f.adjustmentMonths, 0);
  const mitTotal = mitigatingFactors.reduce((sum, f) => sum + f.adjustmentMonths, 0);
  return Math.max(0, baseMonths + aggTotal - mitTotal);
}

/**
 * Apply guilty plea reduction to the adjusted sentence.
 *
 * Reduction is applied as a percentage of the adjusted sentence (after factors).
 * The reduction amount is floored to whole months.
 */
export function applyGuiltyPlea(
  adjustedMonths: number,
  pleaPercent: GuiltyPleaPercent
): { finalMonths: number; reductionMonths: number } {
  if (pleaPercent === 0) {
    return { finalMonths: adjustedMonths, reductionMonths: 0 };
  }
  const reductionMonths = Math.floor(adjustedMonths * (pleaPercent / 100));
  return {
    finalMonths: adjustedMonths - reductionMonths,
    reductionMonths,
  };
}

/**
 * Calculate totality across multiple offences in the basket.
 *
 * Concurrent sentences: take the maximum (they run at the same time).
 * Consecutive sentences: sum them (they run back-to-back).
 * Total effective = concurrent max + consecutive sum.
 *
 * Warnings trigger when:
 * - Consecutive total > 2x the lead offence (first item in basket)
 * - Total effective > statutory maximum for the lead offence
 */
export function calculateTotality(basket: BasketItem[]): TotalityResult {
  if (basket.length === 0) {
    return {
      concurrentMaxMonths: 0,
      consecutiveTotalMonths: 0,
      totalEffectiveMonths: 0,
      warnings: [],
    };
  }

  // The first item in the basket is the lead offence and is always concurrent with itself
  const concurrentItems = basket.filter((item) => item.concurrent);
  const consecutiveItems = basket.filter((item) => !item.concurrent);

  const concurrentMaxMonths =
    concurrentItems.length > 0
      ? Math.max(...concurrentItems.map((item) => item.details.finalMonths))
      : 0;

  const consecutiveTotalMonths = consecutiveItems.reduce(
    (sum, item) => sum + item.details.finalMonths,
    0
  );

  const totalEffectiveMonths = concurrentMaxMonths + consecutiveTotalMonths;

  // Check for totality warnings
  const warnings: TotalityWarning[] = [];
  const leadOffence = basket[0];
  const leadStartingPoint = leadOffence.details.startingPointMonths;

  // Warning: consecutive total exceeds 2x lead offence starting point
  if (consecutiveTotalMonths > leadStartingPoint * 2) {
    warnings.push({
      type: 'exceeds-double-lead',
      message: `Consecutive total (${formatMonths(consecutiveTotalMonths)}) exceeds twice the lead offence starting point (${formatMonths(leadStartingPoint * 2)}). Consider whether the total sentence is just and proportionate.`,
    });
  }

  // Warning: total effective exceeds statutory maximum for lead offence
  const leadGuideline = offenceGuidelines[leadOffence.details.offenceId];
  if (leadGuideline && totalEffectiveMonths > leadGuideline.maxSentenceMonths) {
    warnings.push({
      type: 'exceeds-statutory-max',
      message: `Total effective sentence (${formatMonths(totalEffectiveMonths)}) exceeds the statutory maximum of ${formatMonths(leadGuideline.maxSentenceMonths)} for ${leadGuideline.name}.`,
    });
  }

  return {
    concurrentMaxMonths,
    consecutiveTotalMonths,
    totalEffectiveMonths,
    warnings,
  };
}

/**
 * Format months into a readable string.
 * e.g. 18 -> "1 year 6 months", 24 -> "2 years", 3 -> "3 months"
 */
export function formatMonths(months: number): string {
  if (months === 0) return 'Discharge / Non-custodial';

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  const parts: string[] = [];
  if (years > 0) {
    parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
  }
  if (remainingMonths > 0) {
    parts.push(`${remainingMonths} ${remainingMonths === 1 ? 'month' : 'months'}`);
  }

  return parts.join(' ');
}

// --- Release Date Calculations ---

/**
 * Add months to a date with end-of-month clamping.
 *
 * When adding months would produce a day beyond the target month's
 * last day, clamp to that month's last day instead.
 * e.g. Jan 31 + 1 month = Feb 28 (or Feb 29 in a leap year), not Mar 3.
 *
 * Uses UTC throughout to avoid timezone/DST shifts.
 */
export function addMonthsClamped(startDate: Date, months: number): Date {
  const year = startDate.getUTCFullYear();
  const month = startDate.getUTCMonth();
  const day = startDate.getUTCDate();

  const targetMonth = month + months;
  const targetYear = year + Math.floor(targetMonth / 12);
  const targetMonthNorm = ((targetMonth % 12) + 12) % 12;

  // Last day of the target month (day 0 of next month = last day of target month)
  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, targetMonthNorm + 1, 0)).getUTCDate();
  const clampedDay = Math.min(day, lastDayOfTargetMonth);

  return new Date(Date.UTC(targetYear, targetMonthNorm, clampedDay));
}

/**
 * Break down the interval between two dates into calendar years, months,
 * weeks, and days by sequential subtraction.
 *
 * Uses the same month-clamping logic as addMonthsClamped for consistency
 * with the release date calculation.
 */
export function calendarBreakdown(
  startDate: Date,
  endDate: Date
): { years: number; months: number; weeks: number; days: number } {
  let cursor = new Date(Date.UTC(
    startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate()
  ));
  const target = new Date(Date.UTC(
    endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate()
  ));

  // Count full years
  let years = 0;
  while (addMonthsClamped(cursor, 12) <= target) {
    cursor = addMonthsClamped(cursor, 12);
    years++;
  }

  // Count full months
  let months = 0;
  while (addMonthsClamped(cursor, 1) <= target) {
    cursor = addMonthsClamped(cursor, 1);
    months++;
  }

  // Remaining days
  const remainingMs = target.getTime() - cursor.getTime();
  const remainingDays = Math.round(remainingMs / (1000 * 60 * 60 * 24));

  const weeks = Math.floor(remainingDays / 7);
  const days = remainingDays % 7;

  return { years, months, weeks, days };
}

/**
 * Check if a year is a leap year.
 */
function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Get the number of days in a specific month (0-indexed month).
 */
function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

/**
 * Calculate the release date from a sentencing date and sentence duration in months.
 * Returns the release date, total actual days, calendar breakdown,
 * and step-by-step explanation of the arithmetic.
 */
export function calculateReleaseDate(
  sentencingDate: Date,
  sentenceMonths: number
): ReleaseDateResult {
  if (sentenceMonths <= 0) {
    return {
      startDate: sentencingDate,
      releaseDate: sentencingDate,
      totalDays: 0,
      breakdown: { years: 0, months: 0, weeks: 0, days: 0 },
      explanationSteps: [],
    };
  }

  const steps: string[] = [];
  const startDay = sentencingDate.getUTCDate();
  const startMonth = sentencingDate.getUTCMonth();
  const startYear = sentencingDate.getUTCFullYear();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  // Step 1: Show the sentence in years + months
  const wholeYears = Math.floor(sentenceMonths / 12);
  const remainingMo = sentenceMonths % 12;
  steps.push(`Sentence: ${formatMonths(sentenceMonths)} (${sentenceMonths} calendar months)`);
  steps.push(`Start date: ${formatDate(sentencingDate)}`);

  // Step 2: Add years portion
  let cursor = new Date(Date.UTC(startYear, startMonth, startDay));
  if (wholeYears > 0) {
    const afterYears = addMonthsClamped(cursor, wholeYears * 12);
    const afterYearsDay = afterYears.getUTCDate();
    let yearStep = `Add ${wholeYears} ${wholeYears === 1 ? 'year' : 'years'}: ${formatDate(cursor)} → ${formatDate(afterYears)}`;
    if (afterYearsDay !== startDay) {
      yearStep += ` (day clamped from ${startDay} to ${afterYearsDay} — ${monthNames[afterYears.getUTCMonth()]} ${afterYears.getUTCFullYear()} has ${daysInMonth(afterYears.getUTCFullYear(), afterYears.getUTCMonth())} days)`;
    }
    steps.push(yearStep);
    cursor = afterYears;
  }

  // Step 3: Add months portion
  if (remainingMo > 0) {
    const afterMonths = addMonthsClamped(cursor, remainingMo);
    const afterMonthsDay = afterMonths.getUTCDate();
    const cursorDay = cursor.getUTCDate();
    let monthStep = `Add ${remainingMo} ${remainingMo === 1 ? 'month' : 'months'}: ${formatDate(cursor)} → ${formatDate(afterMonths)}`;
    if (afterMonthsDay !== cursorDay) {
      monthStep += ` (day clamped from ${cursorDay} to ${afterMonthsDay} — ${monthNames[afterMonths.getUTCMonth()]} ${afterMonths.getUTCFullYear()} has ${daysInMonth(afterMonths.getUTCFullYear(), afterMonths.getUTCMonth())} days)`;
    }
    steps.push(monthStep);
  }

  const releaseDate = addMonthsClamped(sentencingDate, sentenceMonths);
  const totalDays = Math.round(
    (releaseDate.getTime() - sentencingDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Step 4: Identify leap years in the period
  const yearStart = startYear;
  const yearEnd = releaseDate.getUTCFullYear();
  const leapYears: number[] = [];
  const nonLeapYears: number[] = [];
  for (let y = yearStart; y <= yearEnd; y++) {
    if (isLeapYear(y)) {
      leapYears.push(y);
    } else {
      nonLeapYears.push(y);
    }
  }

  if (leapYears.length > 0) {
    steps.push(`Leap years in period: ${leapYears.join(', ')} (366 days — 29 days in February)`);
  } else {
    steps.push(`No leap years in period (${yearStart}–${yearEnd})`);
  }

  // Step 5: Total days
  steps.push(`Release date: ${formatDate(releaseDate)}`);
  steps.push(`Total: ${totalDays.toLocaleString()} days from ${formatDate(sentencingDate)} to ${formatDate(releaseDate)}`);

  const breakdown = calendarBreakdown(sentencingDate, releaseDate);

  return { startDate: sentencingDate, releaseDate, totalDays, breakdown, explanationSteps: steps };
}

/**
 * Format a calendar breakdown into a readable string.
 * Always shows all four units for transparency.
 * e.g. { years: 1, months: 6, weeks: 0, days: 3 } -> "1 year, 6 months, 0 weeks, 3 days"
 */
export function formatReleaseDateBreakdown(
  breakdown: { years: number; months: number; weeks: number; days: number }
): string {
  const { years, months, weeks, days } = breakdown;
  return [
    `${years} ${years === 1 ? 'year' : 'years'}`,
    `${months} ${months === 1 ? 'month' : 'months'}`,
    `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`,
    `${days} ${days === 1 ? 'day' : 'days'}`,
  ].join(', ');
}

/**
 * Format a Date as a UK date string: "7 February 2026"
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
