'use client';

import { useState, useCallback } from 'react';
import type {
  WizardStep,
  Culpability,
  HarmCategory,
  GuiltyPleaPercent,
  AppliedFactor,
  Factor,
  CategoryEntry,
  BasketItem,
  SentenceDetails,
} from '@/lib/types';
import {
  getStartingPoint,
  calculateAdjusted,
  applyGuiltyPlea,
  calculateTotality,
  formatMonths,
  calculateReleaseDate,
  formatDate,
  formatReleaseDateBreakdown,
} from '@/lib/calculations';
import { offenceGuidelines } from '@/lib/sentencing-matrix';
import StepIndicator from '@/components/StepIndicator';
import OffenceSelection from '@/components/steps/OffenceSelection';
import CulpabilityHarm from '@/components/steps/CulpabilityHarm';
import FactorAdjustment from '@/components/steps/FactorAdjustment';
import FinalSentence from '@/components/steps/FinalSentence';
import SentenceBasketPanel from '@/components/SentenceBasketPanel';

function getInitialWizardState() {
  return {
    currentStep: 1 as WizardStep,
    offenceId: null as string | null,
    culpability: null as Culpability | null,
    harm: null as HarmCategory | null,
    startingPoint: null as CategoryEntry | null,
    aggravatingFactors: [] as AppliedFactor[],
    mitigatingFactors: [] as AppliedFactor[],
    adjustedMonths: 0,
    guiltyPleaPercent: 0 as GuiltyPleaPercent,
    finalMonths: 0,
  };
}

export default function SentencingWizard() {
  const [wizard, setWizard] = useState(getInitialWizardState());
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [sentencingDate, setSentencingDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  });

  const guideline = wizard.offenceId ? offenceGuidelines[wizard.offenceId] : null;
  const totality = calculateTotality(basket);

  // --- Step 1: Offence Selection ---
  const handleOffenceSelect = useCallback((offenceId: string) => {
    setWizard((prev) => ({
      ...prev,
      offenceId,
      // Reset step 2 selections when offence changes (harm categories may differ)
      culpability: null,
      harm: null,
      startingPoint: null,
      aggravatingFactors: [],
      mitigatingFactors: [],
      adjustedMonths: 0,
      guiltyPleaPercent: 0 as GuiltyPleaPercent,
      finalMonths: 0,
    }));
  }, []);

  // --- Step 2: Culpability & Harm ---
  const handleCulpabilityChange = useCallback((culpability: Culpability) => {
    setWizard((prev) => {
      const harm = prev.harm;
      const offenceId = prev.offenceId;
      if (!offenceId || !harm) {
        return { ...prev, culpability, startingPoint: null };
      }
      const startingPoint = getStartingPoint(offenceId, culpability, harm);
      return { ...prev, culpability, startingPoint };
    });
  }, []);

  const handleHarmChange = useCallback((harm: HarmCategory) => {
    setWizard((prev) => {
      const culpability = prev.culpability;
      const offenceId = prev.offenceId;
      if (!offenceId || !culpability) {
        return { ...prev, harm, startingPoint: null };
      }
      const startingPoint = getStartingPoint(offenceId, culpability, harm);
      return { ...prev, harm, startingPoint };
    });
  }, []);

  // --- Step 3: Factor toggling ---
  const handleToggleAggravating = useCallback((factor: Factor) => {
    setWizard((prev) => {
      const exists = prev.aggravatingFactors.some((f) => f.id === factor.id);
      const newFactors = exists
        ? prev.aggravatingFactors.filter((f) => f.id !== factor.id)
        : [...prev.aggravatingFactors, {
            id: factor.id,
            label: factor.label,
            adjustmentMonths: factor.typicalAdjustmentMonths,
          }];
      const baseMonths = prev.startingPoint?.startingPointMonths ?? 0;
      const adjustedMonths = calculateAdjusted(baseMonths, newFactors, prev.mitigatingFactors);
      const { finalMonths } = applyGuiltyPlea(adjustedMonths, prev.guiltyPleaPercent);
      return { ...prev, aggravatingFactors: newFactors, adjustedMonths, finalMonths };
    });
  }, []);

  const handleToggleMitigating = useCallback((factor: Factor) => {
    setWizard((prev) => {
      const exists = prev.mitigatingFactors.some((f) => f.id === factor.id);
      const newFactors = exists
        ? prev.mitigatingFactors.filter((f) => f.id !== factor.id)
        : [...prev.mitigatingFactors, {
            id: factor.id,
            label: factor.label,
            adjustmentMonths: factor.typicalAdjustmentMonths,
          }];
      const baseMonths = prev.startingPoint?.startingPointMonths ?? 0;
      const adjustedMonths = calculateAdjusted(baseMonths, prev.aggravatingFactors, newFactors);
      const { finalMonths } = applyGuiltyPlea(adjustedMonths, prev.guiltyPleaPercent);
      return { ...prev, mitigatingFactors: newFactors, adjustedMonths, finalMonths };
    });
  }, []);

  // --- Step 4: Guilty plea ---
  const handlePleaChange = useCallback((percent: GuiltyPleaPercent) => {
    setWizard((prev) => {
      const { finalMonths } = applyGuiltyPlea(prev.adjustedMonths, percent);
      return { ...prev, guiltyPleaPercent: percent, finalMonths };
    });
  }, []);

  // --- Navigation ---
  const goToStep = useCallback((step: WizardStep) => {
    setWizard((prev) => {
      // When entering step 3, recalculate adjusted from starting point + existing factors
      if (step === 3 && prev.startingPoint) {
        const adjustedMonths = calculateAdjusted(
          prev.startingPoint.startingPointMonths,
          prev.aggravatingFactors,
          prev.mitigatingFactors
        );
        const { finalMonths } = applyGuiltyPlea(adjustedMonths, prev.guiltyPleaPercent);
        return { ...prev, currentStep: step, adjustedMonths, finalMonths };
      }
      return { ...prev, currentStep: step };
    });
  }, []);

  // --- Basket actions ---
  const handleAddToBasket = useCallback(() => {
    if (!guideline || !wizard.startingPoint || !wizard.culpability || !wizard.harm) return;

    const details: SentenceDetails = {
      offenceId: guideline.id,
      offenceName: guideline.name,
      culpability: wizard.culpability,
      harm: wizard.harm,
      categoryLabel: wizard.startingPoint.label,
      startingPointMonths: wizard.startingPoint.startingPointMonths,
      rangeText: wizard.startingPoint.rangeText,
      aggravatingFactors: wizard.aggravatingFactors,
      mitigatingFactors: wizard.mitigatingFactors,
      adjustedMonths: wizard.adjustedMonths,
      guiltyPleaPercent: wizard.guiltyPleaPercent,
      finalMonths: wizard.finalMonths,
    };

    if (editingItemId) {
      // Update existing basket item
      setBasket((prev) =>
        prev.map((item) =>
          item.id === editingItemId ? { ...item, details } : item
        )
      );
      setEditingItemId(null);
    } else {
      // Add new item to basket
      const newItem: BasketItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        details,
        concurrent: true,
      };
      setBasket((prev) => [...prev, newItem]);
    }

    setWizard(getInitialWizardState());
  }, [guideline, wizard, editingItemId]);

  const handleToggleConcurrent = useCallback((itemId: string) => {
    setBasket((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, concurrent: !item.concurrent } : item
      )
    );
  }, []);

  const handleRemoveItem = useCallback((itemId: string) => {
    setBasket((prev) => prev.filter((item) => item.id !== itemId));
    // If we're editing the item being removed, reset wizard
    if (editingItemId === itemId) {
      setEditingItemId(null);
      setWizard(getInitialWizardState());
    }
  }, [editingItemId]);

  const handleAddAnother = useCallback(() => {
    setEditingItemId(null);
    setWizard(getInitialWizardState());
  }, []);

  // --- Sentencing date ---
  const handleSentencingDateChange = useCallback((dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    setSentencingDate(new Date(Date.UTC(y, m - 1, d)));
  }, []);

  // --- Edit: load basket item back into wizard ---
  const handleEditItem = useCallback((itemId: string) => {
    const item = basket.find((b) => b.id === itemId);
    if (!item) return;

    const d = item.details;
    const startingPoint = getStartingPoint(d.offenceId, d.culpability, d.harm);
    if (!startingPoint) return;

    setEditingItemId(itemId);
    setWizard({
      currentStep: 3 as WizardStep,
      offenceId: d.offenceId,
      culpability: d.culpability,
      harm: d.harm,
      startingPoint,
      aggravatingFactors: d.aggravatingFactors,
      mitigatingFactors: d.mitigatingFactors,
      adjustedMonths: d.adjustedMonths,
      guiltyPleaPercent: d.guiltyPleaPercent,
      finalMonths: d.finalMonths,
    });
  }, [basket]);

  // --- Export sentencing remarks ---
  const handleExportRemarks = useCallback(() => {
    const lines: string[] = [];
    lines.push('SENTENCING REMARKS');
    lines.push('==================');
    lines.push('');

    basket.forEach((item, index) => {
      const d = item.details;
      lines.push(`${index + 1}. ${d.offenceName}`);
      lines.push(`   Category: ${d.categoryLabel}`);
      lines.push(`   Starting point: ${formatMonths(d.startingPointMonths)}`);

      if (d.aggravatingFactors.length > 0) {
        lines.push('   Aggravating factors:');
        d.aggravatingFactors.forEach((f) => {
          lines.push(`     - ${f.label} (+${f.adjustmentMonths} months)`);
        });
      }

      if (d.mitigatingFactors.length > 0) {
        lines.push('   Mitigating factors:');
        d.mitigatingFactors.forEach((f) => {
          lines.push(`     - ${f.label} (-${f.adjustmentMonths} months)`);
        });
      }

      lines.push(`   Adjusted sentence: ${formatMonths(d.adjustedMonths)}`);
      if (d.guiltyPleaPercent > 0) {
        lines.push(`   Guilty plea reduction: ${d.guiltyPleaPercent}%`);
      }
      lines.push(`   Final sentence: ${formatMonths(d.finalMonths)}`);
      lines.push(`   Structure: ${index === 0 ? 'Lead offence' : item.concurrent ? 'Concurrent' : 'Consecutive'}`);
      lines.push('');
    });

    lines.push('---');
    lines.push(`Total effective sentence: ${formatMonths(totality.totalEffectiveMonths)}`);
    if (totality.concurrentMaxMonths > 0) {
      lines.push(`  Concurrent (longest): ${formatMonths(totality.concurrentMaxMonths)}`);
    }
    if (totality.consecutiveTotalMonths > 0) {
      lines.push(`  Consecutive (added): ${formatMonths(totality.consecutiveTotalMonths)}`);
    }

    if (totality.totalEffectiveMonths > 0) {
      const release = calculateReleaseDate(sentencingDate, totality.totalEffectiveMonths);
      lines.push('');
      lines.push(`Sentencing date: ${formatDate(sentencingDate)}`);
      lines.push(`Release date: ${formatDate(release.releaseDate)}`);
      lines.push(`Total days: ${release.totalDays}`);
      lines.push(`Duration: ${formatReleaseDateBreakdown(release.breakdown)}`);
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sentencing-remarks.txt';
    a.click();
    URL.revokeObjectURL(url);
  }, [basket, totality, sentencingDate]);

  // --- Render ---
  return (
    <div className="builder-layout">
      {/* Left: Wizard (70%) */}
      <div className="builder-wizard">
        {editingItemId && (
          <div className="bg-govuk-yellow p-3 mb-4 text-[16px] font-bold">
            Editing offence — changes will update the basket item
          </div>
        )}

        <StepIndicator currentStep={wizard.currentStep} />

        <div className="mt-8 bg-white p-6 border-t-4 border-govuk-blue">
          {wizard.currentStep === 1 && (
            <OffenceSelection
              selectedOffenceId={wizard.offenceId}
              onSelect={handleOffenceSelect}
              onNext={() => goToStep(2)}
            />
          )}

          {wizard.currentStep === 2 && guideline && (
            <CulpabilityHarm
              guideline={guideline}
              culpability={wizard.culpability}
              harm={wizard.harm}
              startingPoint={wizard.startingPoint}
              onCulpabilityChange={handleCulpabilityChange}
              onHarmChange={handleHarmChange}
              onNext={() => goToStep(3)}
              onBack={() => goToStep(1)}
            />
          )}

          {wizard.currentStep === 3 && guideline && wizard.startingPoint && (
            <FactorAdjustment
              startingPoint={wizard.startingPoint}
              availableAggravating={guideline.aggravatingFactors}
              availableMitigating={guideline.mitigatingFactors}
              selectedAggravating={wizard.aggravatingFactors}
              selectedMitigating={wizard.mitigatingFactors}
              adjustedMonths={wizard.adjustedMonths}
              onToggleAggravating={handleToggleAggravating}
              onToggleMitigating={handleToggleMitigating}
              onNext={() => goToStep(4)}
              onBack={() => goToStep(2)}
            />
          )}

          {wizard.currentStep === 4 && guideline && wizard.startingPoint && (
            <FinalSentence
              offenceName={guideline.name}
              categoryEntry={wizard.startingPoint}
              aggravatingFactors={wizard.aggravatingFactors}
              mitigatingFactors={wizard.mitigatingFactors}
              adjustedMonths={wizard.adjustedMonths}
              guiltyPleaPercent={wizard.guiltyPleaPercent}
              finalMonths={wizard.finalMonths}
              isEditing={!!editingItemId}
              sentencingDate={sentencingDate}
              onSentencingDateChange={handleSentencingDateChange}
              onPleaChange={handlePleaChange}
              onAddToBasket={handleAddToBasket}
              onBack={() => goToStep(3)}
            />
          )}
        </div>
      </div>

      {/* Right: Basket sidebar (30%) */}
      <div className="builder-sidebar">
        <SentenceBasketPanel
          basket={basket}
          totality={totality}
          editingItemId={editingItemId}
          sentencingDate={sentencingDate}
          onSentencingDateChange={handleSentencingDateChange}
          onToggleConcurrent={handleToggleConcurrent}
          onRemoveItem={handleRemoveItem}
          onEditItem={handleEditItem}
          onAddAnother={handleAddAnother}
          onExportRemarks={handleExportRemarks}
        />
      </div>
    </div>
  );
}
