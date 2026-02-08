'use client';

import type { Culpability, HarmCategory, CategoryEntry, OffenceGuideline } from '@/lib/types';
import { formatMonths } from '@/lib/calculations';

interface CulpabilityHarmProps {
  guideline: OffenceGuideline;
  culpability: Culpability | null;
  harm: HarmCategory | null;
  startingPoint: CategoryEntry | null;
  onCulpabilityChange: (culpability: Culpability) => void;
  onHarmChange: (harm: HarmCategory) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function CulpabilityHarm({
  guideline,
  culpability,
  harm,
  startingPoint,
  onCulpabilityChange,
  onHarmChange,
  onNext,
  onBack,
}: CulpabilityHarmProps) {
  const canContinue = culpability !== null && harm !== null;

  return (
    <div>
      <h2>Assess culpability and harm</h2>
      <div className="govuk-hint mb-6">
        Select the level of culpability and the harm category to determine the starting point.
      </div>

      {/* Culpability */}
      <div className="govuk-form-group mb-8">
        <fieldset className="govuk-fieldset">
          <legend className="govuk-fieldset__legend govuk-fieldset__legend--m">
            Culpability
          </legend>
          <div className="govuk-radios">
            {guideline.culpabilityOptions.map((option) => (
              <div key={option.value} className="govuk-radios__item">
                <input
                  className="govuk-radios__input"
                  id={`culpability-${option.value}`}
                  name="culpability"
                  type="radio"
                  value={option.value}
                  checked={culpability === option.value}
                  onChange={() => onCulpabilityChange(option.value)}
                  aria-describedby={`culpability-${option.value}-hint`}
                />
                <label
                  className="govuk-radios__label font-bold"
                  htmlFor={`culpability-${option.value}`}
                >
                  {option.label}
                </label>
                <div
                  className="govuk-radios__hint"
                  id={`culpability-${option.value}-hint`}
                >
                  {option.description}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Harm */}
      <div className="govuk-form-group mb-8">
        <fieldset className="govuk-fieldset">
          <legend className="govuk-fieldset__legend govuk-fieldset__legend--m">
            Harm
          </legend>
          <div className="govuk-radios">
            {guideline.harmOptions.map((option) => (
              <div key={option.value} className="govuk-radios__item">
                <input
                  className="govuk-radios__input"
                  id={`harm-${option.value}`}
                  name="harm"
                  type="radio"
                  value={option.value}
                  checked={harm === option.value}
                  onChange={() => onHarmChange(option.value)}
                  aria-describedby={`harm-${option.value}-hint`}
                />
                <label
                  className="govuk-radios__label font-bold"
                  htmlFor={`harm-${option.value}`}
                >
                  {option.label}
                </label>
                <div
                  className="govuk-radios__hint"
                  id={`harm-${option.value}-hint`}
                >
                  {option.description}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Starting point preview */}
      {startingPoint && (
        <div className="govuk-inset-text border-l-[10px] border-govuk-blue">
          <h3 className="mb-2">{startingPoint.label}</h3>
          <dl className="space-y-2">
            <div className="flex gap-2">
              <dt className="font-bold">Starting point:</dt>
              <dd>{formatMonths(startingPoint.startingPointMonths)}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-bold">Category range:</dt>
              <dd>{startingPoint.rangeText}</dd>
            </div>
          </dl>
        </div>
      )}

      <div className="flex gap-4 mt-8">
        <button className="govuk-button govuk-button--secondary" onClick={onBack}>
          Back
        </button>
        <button
          className="govuk-button"
          disabled={!canContinue}
          onClick={onNext}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
