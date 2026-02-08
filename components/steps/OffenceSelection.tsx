'use client';

import { offenceGuidelines } from '@/lib/sentencing-matrix';

interface OffenceSelectionProps {
  selectedOffenceId: string | null;
  onSelect: (offenceId: string) => void;
  onNext: () => void;
}

export default function OffenceSelection({
  selectedOffenceId,
  onSelect,
  onNext,
}: OffenceSelectionProps) {
  const offences = Object.values(offenceGuidelines);

  return (
    <div>
      <div className="govuk-form-group">
        <fieldset className="govuk-fieldset">
          <legend className="govuk-fieldset__legend govuk-fieldset__legend--l">
            Select the offence
          </legend>
          <div className="govuk-hint">
            Choose the offence type to begin calculating the sentence.
          </div>
          <div className="govuk-radios">
            {offences.map((offence) => (
              <div key={offence.id} className="govuk-radios__item">
                <input
                  className="govuk-radios__input"
                  id={`offence-${offence.id}`}
                  name="offence"
                  type="radio"
                  value={offence.id}
                  checked={selectedOffenceId === offence.id}
                  onChange={() => onSelect(offence.id)}
                  aria-describedby={`offence-${offence.id}-hint`}
                />
                <label
                  className="govuk-radios__label font-bold"
                  htmlFor={`offence-${offence.id}`}
                >
                  {offence.name}
                </label>
                <div
                  className="govuk-radios__hint"
                  id={`offence-${offence.id}-hint`}
                >
                  {offence.act} — Maximum: {offence.maxSentenceText ?? `${offence.maxSentenceMonths / 12} years custody`}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-8">
        <button
          className="govuk-button"
          disabled={!selectedOffenceId}
          onClick={onNext}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
