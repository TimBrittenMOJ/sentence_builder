'use client';

import type { AppliedFactor, GuiltyPleaPercent, CategoryEntry } from '@/lib/types';
import { guiltyPleaOptions } from '@/lib/sentencing-matrix';
import {
  applyGuiltyPlea,
  formatMonths,
  calculateReleaseDate,
  formatDate,
  formatReleaseDateBreakdown,
} from '@/lib/calculations';

interface FinalSentenceProps {
  offenceName: string;
  categoryEntry: CategoryEntry;
  aggravatingFactors: AppliedFactor[];
  mitigatingFactors: AppliedFactor[];
  adjustedMonths: number;
  guiltyPleaPercent: GuiltyPleaPercent;
  finalMonths: number;
  isEditing?: boolean;
  sentencingDate: Date;
  onSentencingDateChange: (dateStr: string) => void;
  onPleaChange: (percent: GuiltyPleaPercent) => void;
  onAddToBasket: () => void;
  onBack: () => void;
}

export default function FinalSentence({
  offenceName,
  categoryEntry,
  aggravatingFactors,
  mitigatingFactors,
  adjustedMonths,
  guiltyPleaPercent,
  finalMonths,
  isEditing = false,
  sentencingDate,
  onSentencingDateChange,
  onPleaChange,
  onAddToBasket,
  onBack,
}: FinalSentenceProps) {
  const { reductionMonths } = applyGuiltyPlea(adjustedMonths, guiltyPleaPercent);
  const aggTotal = aggravatingFactors.reduce((sum, f) => sum + f.adjustmentMonths, 0);
  const mitTotal = mitigatingFactors.reduce((sum, f) => sum + f.adjustmentMonths, 0);
  const release = calculateReleaseDate(sentencingDate, finalMonths);

  return (
    <div>
      <h2>Guilty plea and final sentence</h2>
      <div className="govuk-hint mb-6">
        Apply any guilty plea reduction, then review the final sentence.
      </div>

      {/* Guilty plea selection */}
      <div className="govuk-form-group mb-8">
        <fieldset className="govuk-fieldset">
          <legend className="govuk-fieldset__legend govuk-fieldset__legend--m">
            Reduction for guilty plea
          </legend>
          <div className="govuk-radios">
            {guiltyPleaOptions.map((option) => (
              <div key={option.percent} className="govuk-radios__item">
                <input
                  className="govuk-radios__input"
                  id={`plea-${option.percent}`}
                  name="guilty-plea"
                  type="radio"
                  value={option.percent}
                  checked={guiltyPleaPercent === option.percent}
                  onChange={() => onPleaChange(option.percent)}
                  aria-describedby={`plea-${option.percent}-hint`}
                />
                <label
                  className="govuk-radios__label font-bold"
                  htmlFor={`plea-${option.percent}`}
                >
                  {option.label}
                </label>
                <div
                  className="govuk-radios__hint"
                  id={`plea-${option.percent}-hint`}
                >
                  {option.description}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Full sentence breakdown — shows all working */}
      <div className="govuk-inset-text border-l-[10px] border-govuk-blue">
        <h3 className="mb-3">Sentence breakdown</h3>
        <table className="w-full text-[19px]">
          <tbody>
            <tr>
              <td className="py-1">Offence</td>
              <td className="py-1 text-right font-bold">{offenceName}</td>
            </tr>
            <tr>
              <td className="py-1">Category</td>
              <td className="py-1 text-right font-bold">{categoryEntry.label}</td>
            </tr>
            <tr className="border-t border-govuk-grey-2">
              <td className="py-1">Starting point</td>
              <td className="py-1 text-right font-bold">
                {formatMonths(categoryEntry.startingPointMonths)}
              </td>
            </tr>
            {aggTotal > 0 && (
              <tr>
                <td className="py-1 text-govuk-red">
                  + Aggravating ({aggravatingFactors.length})
                </td>
                <td className="py-1 text-right font-bold text-govuk-red">
                  +{aggTotal} months
                </td>
              </tr>
            )}
            {mitTotal > 0 && (
              <tr>
                <td className="py-1 text-govuk-green">
                  − Mitigating ({mitigatingFactors.length})
                </td>
                <td className="py-1 text-right font-bold text-govuk-green">
                  −{mitTotal} months
                </td>
              </tr>
            )}
            <tr className="border-t border-govuk-grey-2">
              <td className="py-1">Adjusted sentence</td>
              <td className="py-1 text-right font-bold">{formatMonths(adjustedMonths)}</td>
            </tr>
            {reductionMonths > 0 && (
              <tr>
                <td className="py-1 text-govuk-green">
                  − Guilty plea ({guiltyPleaPercent}%)
                </td>
                <td className="py-1 text-right font-bold text-govuk-green">
                  −{reductionMonths} months
                </td>
              </tr>
            )}
            <tr className="border-t-2 border-govuk-black">
              <td className="py-2 font-bold text-[24px]">Final sentence</td>
              <td className="py-2 text-right font-bold text-[24px]">
                {formatMonths(finalMonths)}
              </td>
            </tr>
          </tbody>
        </table>
        <p className="text-[14px] text-govuk-grey-1 mt-2">
          Category range: {categoryEntry.rangeText}
        </p>
      </div>

      {/* Release date calculation */}
      {finalMonths > 0 && (
        <div className="govuk-inset-text border-l-[10px] border-govuk-green mt-6">
          <h3 className="mb-3">Release date calculation</h3>

          <div className="govuk-form-group mb-4">
            <label className="text-[16px] font-bold block mb-1" htmlFor="sentencing-date">
              Sentencing date
            </label>
            <div className="govuk-hint text-[14px]">
              The date the sentence starts. Defaults to today.
            </div>
            <input
              type="date"
              id="sentencing-date"
              value={sentencingDate.toISOString().split('T')[0]}
              onChange={(e) => onSentencingDateChange(e.target.value)}
            />
          </div>

          <table className="w-full text-[19px] mb-3">
            <tbody>
              <tr>
                <td className="py-1">Release date</td>
                <td className="py-1 text-right font-bold">{formatDate(release.releaseDate)}</td>
              </tr>
              <tr>
                <td className="py-1">Total actual days</td>
                <td className="py-1 text-right font-bold">{release.totalDays.toLocaleString()} days</td>
              </tr>
            </tbody>
          </table>

          <details className="mb-2">
            <summary className="text-[16px] font-bold cursor-pointer text-govuk-blue underline">
              How this was calculated
            </summary>
            <div className="mt-3 space-y-3">
              <table className="w-full text-[16px]">
                <tbody>
                  <tr>
                    <td className="py-1">Sentence</td>
                    <td className="py-1 text-right font-bold">{formatMonths(finalMonths)}</td>
                  </tr>
                  <tr>
                    <td className="py-1">Starting from</td>
                    <td className="py-1 text-right font-bold">{formatDate(sentencingDate)}</td>
                  </tr>
                  <tr className="border-t border-govuk-grey-2">
                    <td className="py-1">Release date</td>
                    <td className="py-1 text-right font-bold">{formatDate(release.releaseDate)}</td>
                  </tr>
                  <tr>
                    <td className="py-1">Total actual days</td>
                    <td className="py-1 text-right font-bold">{release.totalDays.toLocaleString()} days</td>
                  </tr>
                  <tr className="border-t border-govuk-grey-2">
                    <td className="py-1">Calendar breakdown</td>
                    <td className="py-1 text-right font-bold text-[14px]">
                      {formatReleaseDateBreakdown(release.breakdown)}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="bg-[#f3f2f1] p-3 text-[14px] space-y-1">
                <p className="font-bold mb-2">Step-by-step working</p>
                {release.explanationSteps.map((step, i) => (
                  <p key={i}>{step}</p>
                ))}
              </div>
            </div>
          </details>
        </div>
      )}

      {/* Factor details */}
      {(aggravatingFactors.length > 0 || mitigatingFactors.length > 0) && (
        <details className="mb-8">
          <summary className="text-[19px] font-bold cursor-pointer text-govuk-blue underline">
            View selected factors
          </summary>
          <div className="mt-4 space-y-4">
            {aggravatingFactors.length > 0 && (
              <div>
                <h3 className="text-[19px] mb-2">Aggravating factors</h3>
                <ul className="list-disc pl-6 space-y-1">
                  {aggravatingFactors.map((f) => (
                    <li key={f.id}>
                      {f.label} (+{f.adjustmentMonths} months)
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {mitigatingFactors.length > 0 && (
              <div>
                <h3 className="text-[19px] mb-2">Mitigating factors</h3>
                <ul className="list-disc pl-6 space-y-1">
                  {mitigatingFactors.map((f) => (
                    <li key={f.id}>
                      {f.label} (−{f.adjustmentMonths} months)
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </details>
      )}

      <div className="flex gap-4 mt-8">
        <button className="govuk-button govuk-button--secondary" onClick={onBack}>
          Back
        </button>
        <button className="govuk-button" onClick={onAddToBasket}>
          {isEditing ? 'Save changes' : 'Add to sentence basket'}
        </button>
      </div>
    </div>
  );
}
