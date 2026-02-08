'use client';

import type { BasketItem, TotalityResult } from '@/lib/types';
import { formatMonths } from '@/lib/calculations';

interface SentenceTimelineProps {
  basket: BasketItem[];
  totality: TotalityResult;
}

export default function SentenceTimeline({ basket, totality }: SentenceTimelineProps) {
  if (basket.length === 0) return null;

  const totalMonths = totality.totalEffectiveMonths;
  if (totalMonths === 0) return null;

  // Separate concurrent and consecutive items
  const concurrentItems = basket.filter((item) => item.concurrent);
  const consecutiveItems = basket.filter((item) => !item.concurrent);
  const concurrentMax = totality.concurrentMaxMonths;

  return (
    <div className="mt-4">
      <h4 className="text-[16px] font-bold mb-2">Sentence structure</h4>

      <div className="space-y-1">
        {/* Concurrent bars — all start at left=0, width proportional to their sentence */}
        {concurrentItems.map((item, index) => {
          const widthPercent = Math.max(5, (item.details.finalMonths / totalMonths) * 100);
          return (
            <div key={item.id} className="relative" style={{ height: '32px' }}>
              <div
                className={`timeline-bar ${index === 0 ? 'timeline-bar--lead' : 'timeline-bar--concurrent'}`}
                style={{ width: `${widthPercent}%` }}
                title={`${item.details.offenceName}: ${formatMonths(item.details.finalMonths)} (concurrent)`}
              >
                {item.details.finalMonths >= 3 && formatMonths(item.details.finalMonths)}
              </div>
            </div>
          );
        })}

        {/* Consecutive bars — start after the concurrent max, chained */}
        {consecutiveItems.map((item) => {
          const offsetPercent = (concurrentMax / totalMonths) * 100;
          const widthPercent = Math.max(5, (item.details.finalMonths / totalMonths) * 100);
          return (
            <div key={item.id} className="relative" style={{ height: '32px' }}>
              <div
                className="timeline-bar timeline-bar--consecutive"
                style={{
                  width: `${widthPercent}%`,
                  marginLeft: `${offsetPercent}%`,
                }}
                title={`${item.details.offenceName}: ${formatMonths(item.details.finalMonths)} (consecutive)`}
              >
                {item.details.finalMonths >= 3 && formatMonths(item.details.finalMonths)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Scale line */}
      <div className="flex justify-between text-[12px] text-govuk-grey-1 mt-1 border-t border-govuk-grey-2 pt-1">
        <span>0</span>
        <span>{formatMonths(totalMonths)}</span>
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-2 text-[14px]">
        {concurrentItems.length > 0 && (
          <div className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 bg-govuk-blue" />
            <span>Concurrent</span>
          </div>
        )}
        {consecutiveItems.length > 0 && (
          <div className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 bg-govuk-green" />
            <span>Consecutive</span>
          </div>
        )}
      </div>
    </div>
  );
}
