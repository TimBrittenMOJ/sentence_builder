'use client';

import { useState } from 'react';
import type { BasketItem, TotalityResult } from '@/lib/types';
import {
  formatMonths,
  calculateReleaseDate,
  formatDate,
  formatReleaseDateBreakdown,
} from '@/lib/calculations';
import SentenceTimeline from './SentenceTimeline';

interface SentenceBasketPanelProps {
  basket: BasketItem[];
  totality: TotalityResult;
  editingItemId: string | null;
  sentencingDate: Date;
  onSentencingDateChange: (dateStr: string) => void;
  onToggleConcurrent: (itemId: string) => void;
  onRemoveItem: (itemId: string) => void;
  onEditItem: (itemId: string) => void;
  onAddAnother: () => void;
  onExportRemarks: () => void;
}

function BasketCard({
  item,
  index,
  isEditing,
  onToggleConcurrent,
  onRemoveItem,
  onEditItem,
}: {
  item: BasketItem;
  index: number;
  isEditing: boolean;
  onToggleConcurrent: () => void;
  onRemoveItem: () => void;
  onEditItem: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`basket-card ${isEditing ? 'basket-card--editing' : ''}`}>
      {/* Header row */}
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="govuk-tag govuk-tag--grey text-[12px]">
              {index === 0 ? 'Lead' : `#${index + 1}`}
            </span>
            {item.concurrent && index > 0 && (
              <span className="govuk-tag govuk-tag--blue text-[12px]">Con</span>
            )}
            {!item.concurrent && index > 0 && (
              <span className="govuk-tag govuk-tag--green text-[12px]">Seq</span>
            )}
          </div>
          <p className="text-[16px] font-bold leading-tight truncate">
            {item.details.offenceName}
          </p>
          <p className="text-[14px] text-govuk-grey-1">
            {item.details.categoryLabel}
          </p>
        </div>
        <span className="text-[19px] font-bold whitespace-nowrap">
          {formatMonths(item.details.finalMonths)}
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 mt-2 text-[14px]">
        <button
          className="text-govuk-blue underline"
          onClick={onEditItem}
        >
          Edit
        </button>
        {index > 0 && (
          <>
            <button
              className="text-govuk-blue underline"
              onClick={onToggleConcurrent}
            >
              {item.concurrent ? 'Make consecutive' : 'Make concurrent'}
            </button>
            <button
              className="text-govuk-red underline"
              onClick={onRemoveItem}
            >
              Remove
            </button>
          </>
        )}
        <button
          className="text-govuk-blue underline ml-auto"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? 'Hide' : 'Details'}
        </button>
      </div>

      {/* Expandable breakdown */}
      {expanded && (
        <div className="mt-3 pt-3 border-t border-govuk-grey-2 text-[14px] text-govuk-grey-1 space-y-1">
          <p>Starting point: {formatMonths(item.details.startingPointMonths)}</p>
          {item.details.aggravatingFactors.length > 0 && (
            <p className="text-govuk-red">
              + Aggravating: +{item.details.aggravatingFactors.reduce((s, f) => s + f.adjustmentMonths, 0)} months
            </p>
          )}
          {item.details.mitigatingFactors.length > 0 && (
            <p className="text-govuk-green">
              - Mitigating: -{item.details.mitigatingFactors.reduce((s, f) => s + f.adjustmentMonths, 0)} months
            </p>
          )}
          <p>Adjusted: {formatMonths(item.details.adjustedMonths)}</p>
          {item.details.guiltyPleaPercent > 0 && (
            <p className="text-govuk-green">Guilty plea: -{item.details.guiltyPleaPercent}%</p>
          )}
          <p className="font-bold text-govuk-black">
            Final: {formatMonths(item.details.finalMonths)}
          </p>
        </div>
      )}
    </div>
  );
}

export default function SentenceBasketPanel({
  basket,
  totality,
  editingItemId,
  sentencingDate,
  onSentencingDateChange,
  onToggleConcurrent,
  onRemoveItem,
  onEditItem,
  onAddAnother,
  onExportRemarks,
}: SentenceBasketPanelProps) {
  return (
    <div className="p-4">
      {/* Header */}
      <h3 className="text-[19px] mb-1">Sentence basket</h3>
      <p className="text-[14px] text-govuk-grey-1 mb-4">
        {basket.length === 0
          ? 'No offences sentenced yet'
          : `${basket.length} offence${basket.length !== 1 ? 's' : ''}`}
      </p>

      {/* Empty state */}
      {basket.length === 0 && (
        <div className="border-2 border-dashed border-govuk-grey-2 p-6 text-center text-govuk-grey-1">
          <p className="text-[16px] mb-2">Complete the wizard to add an offence</p>
          <p className="text-[14px]">
            Each sentenced offence will appear here
          </p>
        </div>
      )}

      {/* Basket items */}
      {basket.length > 0 && (
        <>
          <div className="space-y-0">
            {basket.map((item, index) => (
              <BasketCard
                key={item.id}
                item={item}
                index={index}
                isEditing={editingItemId === item.id}
                onToggleConcurrent={() => onToggleConcurrent(item.id)}
                onRemoveItem={() => onRemoveItem(item.id)}
                onEditItem={() => onEditItem(item.id)}
              />
            ))}
          </div>

          {/* Timeline visualization */}
          <SentenceTimeline basket={basket} totality={totality} />

          {/* Totality summary */}
          <div className="mt-4 pt-4 border-t-2 border-govuk-black">
            <table className="w-full text-[16px]">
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
                    <td className="py-1">+ Consecutive</td>
                    <td className="py-1 text-right font-bold">
                      {formatMonths(totality.consecutiveTotalMonths)}
                    </td>
                  </tr>
                )}
                <tr className="border-t-2 border-govuk-black">
                  <td className="py-2 font-bold text-[19px]">Total effective</td>
                  <td className="py-2 text-right font-bold text-[19px]">
                    {formatMonths(totality.totalEffectiveMonths)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Release date */}
          {totality.totalEffectiveMonths > 0 && (() => {
            const release = calculateReleaseDate(sentencingDate, totality.totalEffectiveMonths);
            return (
              <div className="mt-3 pt-3 border-t border-govuk-grey-2">
                <div className="govuk-form-group mb-3">
                  <label className="text-[14px] font-bold block mb-1" htmlFor="basket-sentencing-date">
                    Sentencing date
                  </label>
                  <input
                    type="date"
                    id="basket-sentencing-date"
                    className="w-full text-[16px]"
                    value={sentencingDate.toISOString().split('T')[0]}
                    onChange={(e) => onSentencingDateChange(e.target.value)}
                  />
                </div>
                <table className="w-full text-[14px] mb-2">
                  <tbody>
                    <tr>
                      <td className="py-1">Release date</td>
                      <td className="py-1 text-right font-bold">{formatDate(release.releaseDate)}</td>
                    </tr>
                    <tr>
                      <td className="py-1">Total days</td>
                      <td className="py-1 text-right font-bold">{release.totalDays.toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
                <details>
                  <summary className="text-[14px] font-bold cursor-pointer text-govuk-blue underline">
                    How this was calculated
                  </summary>
                  <div className="mt-2 space-y-2">
                    <table className="w-full text-[14px]">
                      <tbody>
                        <tr>
                          <td className="py-1">Breakdown</td>
                          <td className="py-1 text-right font-bold">{formatReleaseDateBreakdown(release.breakdown)}</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="bg-[#f3f2f1] p-2 text-[12px] space-y-1">
                      <p className="font-bold mb-1">Step-by-step working</p>
                      {release.explanationSteps.map((step, i) => (
                        <p key={i}>{step}</p>
                      ))}
                    </div>
                  </div>
                </details>
              </div>
            );
          })()}

          {/* Totality warnings */}
          {totality.warnings.map((warning, i) => (
            <div
              key={i}
              className="mt-3 border-l-4 border-govuk-red bg-[#fef7f5] p-3 text-[14px]"
            >
              <strong className="block mb-1">Totality warning</strong>
              {warning.message}
            </div>
          ))}

          {/* Action buttons */}
          <div className="mt-4 space-y-2">
            <button
              className="govuk-button govuk-button--secondary w-full text-[16px]"
              onClick={onAddAnother}
            >
              Add another offence
            </button>
            <button
              className="govuk-button w-full text-[16px]"
              onClick={onExportRemarks}
            >
              Export sentencing remarks
            </button>
          </div>
        </>
      )}
    </div>
  );
}
