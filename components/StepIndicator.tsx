'use client';

import type { WizardStep } from '@/lib/types';

interface StepIndicatorProps {
  currentStep: WizardStep;
}

const steps: { number: WizardStep; label: string }[] = [
  { number: 1, label: 'Offence' },
  { number: 2, label: 'Category' },
  { number: 3, label: 'Adjustments' },
  { number: 4, label: 'Final sentence' },
];

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <nav aria-label="Sentencing steps progress">
      <ol className="flex border-b-2 border-govuk-grey-2">
        {steps.map((step) => {
          const isActive = step.number === currentStep;
          const isComplete = step.number < currentStep;

          return (
            <li
              key={step.number}
              className={`flex-1 pb-3 text-center text-[16px] font-bold leading-5
                ${isActive ? 'border-b-4 border-govuk-blue -mb-[2px]' : ''}
                ${isComplete ? 'text-govuk-grey-1' : ''}
                ${isActive ? 'text-govuk-black' : ''}
                ${!isActive && !isComplete ? 'text-govuk-grey-2' : ''}
              `}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="block text-[14px] font-normal leading-4 mb-1">
                Step {step.number} of {steps.length}
              </span>
              {step.label}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
