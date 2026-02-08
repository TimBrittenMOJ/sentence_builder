'use client';

import type { Factor, AppliedFactor, CategoryEntry } from '@/lib/types';
import { formatMonths } from '@/lib/calculations';

interface FactorAdjustmentProps {
  startingPoint: CategoryEntry;
  availableAggravating: Factor[];
  availableMitigating: Factor[];
  selectedAggravating: AppliedFactor[];
  selectedMitigating: AppliedFactor[];
  adjustedMonths: number;
  onToggleAggravating: (factor: Factor) => void;
  onToggleMitigating: (factor: Factor) => void;
  onNext: () => void;
  onBack: () => void;
}

function FactorCheckbox({
  factor,
  checked,
  type,
  onToggle,
}: {
  factor: Factor;
  checked: boolean;
  type: 'aggravating' | 'mitigating';
  onToggle: () => void;
}) {
  const inputId = `factor-${factor.id}`;
  const hintId = `factor-${factor.id}-hint`;

  return (
    <div className="govuk-checkboxes__item">
      <input
        className="govuk-checkboxes__input"
        id={inputId}
        name={`${type}-factors`}
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        aria-describedby={hintId}
      />
      <label className="govuk-checkboxes__label font-bold" htmlFor={inputId}>
        {factor.label}
        {factor.statutory && (
          <span className="govuk-tag govuk-tag--blue ml-2 text-[12px] align-middle">
            Statutory
          </span>
        )}
      </label>
      <div className="govuk-checkboxes__hint" id={hintId}>
        {factor.description}
        <span className="block mt-1 text-[14px]">
          Typical adjustment: {type === 'aggravating' ? '+' : '\u2212'}
          {factor.typicalAdjustmentMonths} {factor.typicalAdjustmentMonths === 1 ? 'month' : 'months'}
        </span>
      </div>
    </div>
  );
}

export default function FactorAdjustment({
  startingPoint,
  availableAggravating,
  availableMitigating,
  selectedAggravating,
  selectedMitigating,
  adjustedMonths,
  onToggleAggravating,
  onToggleMitigating,
  onNext,
  onBack,
}: FactorAdjustmentProps) {
  const aggTotal = selectedAggravating.reduce((sum, f) => sum + f.adjustmentMonths, 0);
  const mitTotal = selectedMitigating.reduce((sum, f) => sum + f.adjustmentMonths, 0);

  return (
    <div>
      <h2>Aggravating and mitigating factors</h2>
      <div className="govuk-hint mb-6">
        Select factors that apply to this offence. The sentence will be adjusted accordingly.
      </div>

      {/* Starting point hero card */}
      <div className="bg-govuk-blue text-govuk-white p-6 mb-6">
        <p className="text-[16px] mb-1">{startingPoint.label} — Starting point</p>
        <p className="text-[36px] font-bold leading-tight">
          {formatMonths(startingPoint.startingPointMonths)}
        </p>
        <p className="text-[14px] mt-1 opacity-80">
          Range: {startingPoint.rangeText}
        </p>
      </div>

      {/* Calculation summary — live updating */}
      <div className="govuk-inset-text border-l-[10px] border-govuk-blue mb-8">
        <h3 className="mb-2">Calculation</h3>
        <table className="w-full text-[19px]">
          <tbody>
            <tr>
              <td className="py-1">Starting point</td>
              <td className="py-1 text-right font-bold">
                {formatMonths(startingPoint.startingPointMonths)}
              </td>
            </tr>
            {aggTotal > 0 && (
              <tr>
                <td className="py-1 text-govuk-red">
                  + Aggravating ({selectedAggravating.length} factor{selectedAggravating.length !== 1 ? 's' : ''})
                </td>
                <td className="py-1 text-right font-bold text-govuk-red">
                  +{aggTotal} months
                </td>
              </tr>
            )}
            {mitTotal > 0 && (
              <tr>
                <td className="py-1 text-govuk-green">
                  − Mitigating ({selectedMitigating.length} factor{selectedMitigating.length !== 1 ? 's' : ''})
                </td>
                <td className="py-1 text-right font-bold text-govuk-green">
                  −{mitTotal} months
                </td>
              </tr>
            )}
            <tr className="border-t-2 border-govuk-black">
              <td className="py-2 font-bold">Adjusted sentence</td>
              <td className="py-2 text-right font-bold text-[24px]">
                {formatMonths(adjustedMonths)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Aggravating factors */}
      <div className="govuk-form-group mb-8">
        <fieldset className="govuk-fieldset">
          <legend className="govuk-fieldset__legend govuk-fieldset__legend--m">
            Aggravating factors
          </legend>
          <div className="govuk-hint">(increase sentence)</div>
          <div className="govuk-checkboxes">
            {availableAggravating.map((factor) => {
              const isSelected = selectedAggravating.some((f) => f.id === factor.id);
              return (
                <FactorCheckbox
                  key={factor.id}
                  factor={factor}
                  checked={isSelected}
                  type="aggravating"
                  onToggle={() => onToggleAggravating(factor)}
                />
              );
            })}
          </div>
        </fieldset>
      </div>

      {/* Mitigating factors */}
      <div className="govuk-form-group mb-8">
        <fieldset className="govuk-fieldset">
          <legend className="govuk-fieldset__legend govuk-fieldset__legend--m">
            Mitigating factors
          </legend>
          <div className="govuk-hint">(reduce sentence)</div>
          <div className="govuk-checkboxes">
            {availableMitigating.map((factor) => {
              const isSelected = selectedMitigating.some((f) => f.id === factor.id);
              return (
                <FactorCheckbox
                  key={factor.id}
                  factor={factor}
                  checked={isSelected}
                  type="mitigating"
                  onToggle={() => onToggleMitigating(factor)}
                />
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="flex gap-4 mt-8">
        <button className="govuk-button govuk-button--secondary" onClick={onBack}>
          Back
        </button>
        <button className="govuk-button" onClick={onNext}>
          Continue
        </button>
      </div>
    </div>
  );
}
