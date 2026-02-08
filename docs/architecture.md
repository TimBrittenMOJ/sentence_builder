

# Technical Architecture

## Technology Stack

### Frontend
- **Framework**: Next.js 14.2+ (App Router)
- **Language**: TypeScript 5.x (strict mode)
- **Styling**: Tailwind CSS 3.x
- **UI Components**: Custom (Gov.UK patterns, no component library)

### State Management
- React useState for prototype
- No global state library needed (simple wizard flow)
- Basket stored in parent component state

### Data Layer
- Hardcoded TypeScript objects for sentencing matrices
- No API calls or database for prototype
- Export via clipboard API

## Component Architecture

### Page Structure

app/layout.tsx
└── app/page.tsx (SentencingWizard)
├── StepIndicator (currentStep)
├── Step 1: OffenceSelection
├── Step 2: CulpabilityHarm
├── Step 3: FactorAdjustment
├── Step 4: FinalSentence
└── SentenceBasket (conditional)

### Data Flow
1. User action in step component
2. Calls onChange handler passed as prop
3. Parent updates state
4. Calculation functions called
5. UI re-renders with new values

### Key Design Decisions

**Why Next.js App Router?**
- HMCTS standard for new projects
- File-based routing (though we only need one page)
- TypeScript integration
- Future-proof for production version

**Why no component library?**
- Gov.UK has specific design requirements
- Custom components ensure exact matching
- Lighter bundle size for prototype
- Educational for dev team (see how components built)

**Why hardcoded data?**
- Prototype doesn't need database
- Faster development
- Data structure documented for production
- Easy to swap for API calls later

## Calculation Engine

All calculations are pure functions in `/lib/calculations.ts`:
```typescript
// No side effects, testable, deterministic
getStartingPoint(culp, harm) => {label, months, range}
calculateAdjusted(base, agg[], mit[]) => months
applyGuiltyPlea(adjusted, percent) => months
calculateTotality(basket[]) => {concurrent, consecutive, total, warning}
```

## State Shape
```typescript
// Main wizard state
{
  currentStep: 1 | 2 | 3 | 4,
  offence: 'theft-general' | null,
  culpability: 'high' | 'medium' | 'lesser',
  harm: '1' | '2' | '3' | '4',
  category: string, // e.g., "Category 2B"
  startingPointMonths: number,
  categoryRange: string,
  aggravatingFactors: Array<{id, label, months}>,
  mitigatingFactors: Array<{id, label, months}>,
  adjustedMonths: number,
  guiltyPleaPercent: 0 | 10 | 25 | 33,
  finalMonths: number
}

// Basket state
{
  basket: Array<{
    id: string,
    offence: string,
    category: string,
    finalMonths: number,
    concurrent: boolean,
    details: {starting, agg[], mit[], plea}
  }>
}
```

## Production Architecture Considerations

### Database Schema (for full version)
- `offences` table (offence types, maximums, effective dates)
- `sentencing_matrices` table (culp × harm grid per offence)
- `factors` table (aggravating/mitigating per offence)
- `sentencing_sessions` table (draft sentences, audit trail)

### API Layer
- `/api/offences` - List available offences
- `/api/matrices/:offenceId` - Get sentencing matrix
- `/api/factors/:offenceId` - Get applicable factors
- `/api/sessions` - CRUD for draft sentences

### Integration Points
- DCS/Common Platform: Import case data
- Court recording systems: Export sentencing remarks
- Sentencing Council: Guideline updates

### Security Considerations
- Azure AD authentication (judicial users only)
- Row-level security (judges see own drafts only)
- Audit logging (all sentencing decisions)
- HTTPS only, no PII in logs

## Performance

Prototype targets:
- < 100ms for calculations
- < 1s for step transitions
- Works offline (no network calls)

Production targets:
- < 2s page load on 3G
- < 500ms API responses
- Works on IE11 (Gov.UK requirement... maybe check if still needed)

## Accessibility

Prototype: Basic keyboard navigation
Production: Full WCAG 2.1 AA compliance
- Screen reader tested
- Keyboard-only navigation
- High contrast mode support
- Gov.UK accessibility team review

## Browser Support

Prototype: Modern browsers (Chrome, Firefox, Safari, Edge)
Production: Gov.UK browser support policy
- IE11 (if still required by 2026)
- Last 2 versions of major browsers
- Mobile Safari iOS 12+S