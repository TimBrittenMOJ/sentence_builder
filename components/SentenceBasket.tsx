'use client';

import type { BasketItem, TotalityResult } from '@/lib/types';
import { formatMonths } from '@/lib/calculations';

interface SentenceBasketProps {
  basket: BasketItem[];
  totality: TotalityResult;
  onToggleConcurrent: (itemId: string) => void;
  onRemoveItem: (itemId: string) => void;
  onAddAnother: () => void;
}

export default function SentenceBasket({
  basket,
  totality,
  onToggleConcurrent,
  onRemoveItem,
  onAddAnother,
}: SentenceBasketProps) {
  if (basket.length === 0) return null;

  return (
    <div className="mt-10">
      <h2>Sentence basket</h2>
      <div className="govuk-hint mb-6">
        {basket.length} offence{basket.length !== 1 ? 's' : ''} sentenced.
        Set each as concurrent or consecutive to determine the total effective sentence.
      </div>

      {/* Offence list */}
      <div className="space-y-4 mb-8">
        {basket.map((item, index) => (
          <div key={item.id} className="border-2 border-govuk-grey-2 p-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="govuk-tag govuk-tag--grey mr-2">
                  {index === 0 ? 'Lead' : `#${index + 1}`}
                </span>
                <span className="text-[19px] font-bold">
                  {item.details.offenceName}
                </span>
                <span className="text-[16px] text-govuk-grey-1 block mt-1">
                  {item.details.categoryLabel} — {formatMonths(item.details.finalMonths)}
                </span>
              </div>
              {index > 0 && (
                <button
                  className="text-govuk-red underline text-[16px]"
                  onClick={() => onRemoveItem(item.id)}
                >
                  Remove
                </button>
              )}
            </div>

            {/* Concurrent/consecutive toggle — GOV.UK inline radios */}
            {index > 0 && (
              <div className="govuk-radios govuk-radios--inline mt-3">
                <div className="govuk-radios__item">
                  <input
                    className="govuk-radios__input"
                    id={`structure-${item.id}-concurrent`}
                    name={`structure-${item.id}`}
                    type="radio"
                    checked={item.concurrent}
                    onChange={() => {
                      if (!item.concurrent) onToggleConcurrent(item.id);
                    }}
                  />
                  <label
                    className="govuk-radios__label"
                    htmlFor={`structure-${item.id}-concurrent`}
                  >
                    Concurrent
                  </label>
                </div>
                <div className="govuk-radios__item">
                  <input
                    className="govuk-radios__input"
                    id={`structure-${item.id}-consecutive`}
                    name={`structure-${item.id}`}
                    type="radio"
                    checked={!item.concurrent}
                    onChange={() => {
                      if (item.concurrent) onToggleConcurrent(item.id);
                    }}
                  />
                  <label
                    className="govuk-radios__label"
                    htmlFor={`structure-${item.id}-consecutive`}
                  >
                    Consecutive
                  </label>
                </div>
              </div>
            )}

            {/* Expandable details */}
            <details className="mt-3">
              <summary className="text-[14px] text-govuk-blue underline cursor-pointer">
                View breakdown
              </summary>
              <div className="mt-2 text-[16px] text-govuk-grey-1">
                <p>Starting point: {formatMonths(item.details.startingPointMonths)}</p>
                {item.details.aggravatingFactors.length > 0 && (
                  <p>
                    + Aggravating: +
                    {item.details.aggravatingFactors.reduce((s, f) => s + f.adjustmentMonths, 0)} months
                    ({item.details.aggravatingFactors.map((f) => f.label).join(', ')})
                  </p>
                )}
                {item.details.mitigatingFactors.length > 0 && (
                  <p>
                    − Mitigating: −
                    {item.details.mitigatingFactors.reduce((s, f) => s + f.adjustmentMonths, 0)} months
                    ({item.details.mitigatingFactors.map((f) => f.label).join(', ')})
                  </p>
                )}
                <p>Adjusted: {formatMonths(item.details.adjustedMonths)}</p>
                {item.details.guiltyPleaPercent > 0 && (
                  <p>Guilty plea: −{item.details.guiltyPleaPercent}%</p>
                )}
                <p className="font-bold">Final: {formatMonths(item.details.finalMonths)}</p>
              </div>
            </details>
          </div>
        ))}
      </div>

      {/* Totality summary */}
      <div className="govuk-inset-text border-l-[10px] border-govuk-black mb-6">
        <h3 className="mb-3">Total effective sentence</h3>
        <table className="w-full text-[19px]">
          <tbody>
            {totality.concurrentMaxMonths > 0 && (
              <tr>
                <td className="py-1">Concurrent (longest)</td>
                <td className="py-1 text-right font-bold">
                  {formatMonths(totality.concurrentMaxMonths)}
                </td>
              </tr>
            )}
            {totality.consecutiveTotalMonths > 0 && (
              <tr>
                <td className="py-1">+ Consecutive (added)</td>
                <td className="py-1 text-right font-bold">
                  {formatMonths(totality.consecutiveTotalMonths)}
                </td>
              </tr>
            )}
            <tr className="border-t-2 border-govuk-black">
              <td className="py-2 font-bold text-[24px]">Total effective</td>
              <td className="py-2 text-right font-bold text-[24px]">
                {formatMonths(totality.totalEffectiveMonths)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Totality warnings */}
      {totality.warnings.map((warning, i) => (
        <div key={i} className="govuk-warning-text border-l-4 border-govuk-red bg-[#fef7f5] p-4 mb-4">
          <span className="govuk-warning-text__icon" aria-hidden="true">!</span>
          <strong className="text-[19px] font-bold block mb-1">Totality warning</strong>
          <span className="text-[16px]">{warning.message}</span>
        </div>
      ))}

      <div className="mt-6">
        <button className="govuk-button govuk-button--secondary" onClick={onAddAnother}>
          Add another offence
        </button>
      </div>
    </div>
  );
}
