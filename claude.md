

# Crown Court Sentencing App - Prototype

## Project Overview
A prototype application for Crown Court judges to build complex sentences based on Sentencing Council guidelines. This demonstrates the workflow and calculation logic that will be handed to a full dev team.

## Architecture
- **Framework**: Next.js 14 with TypeScript and App Router
- **Styling**: Tailwind CSS following Gov.UK Design System patterns
- **State**: React useState (no persistence for prototype)
- **Data**: Hardcoded sentencing guidelines in /lib/sentencing-matrix.ts

## Core Concepts

### Sentencing Workflow
1. Judge selects offence type
2. Assesses culpability (high/medium/lesser) and harm (categories 1-4)
3. System calculates starting point from matrix
4. Judge applies aggravating/mitigating factors
5. System applies guilty plea reduction
6. Sentence added to "basket" for multiple offences
7. Concurrent/consecutive structure determined
8. Totality principle applied

### Key Calculations

**Starting Point**: Culpability × Harm matrix lookup
**Adjusted Sentence**: Starting + Aggravating - Mitigating (min 0)
**Final Sentence**: Adjusted - (Adjusted × Plea%)
**Total Effective**: Max(Concurrent) + Sum(Consecutive)

### Totality Principle
Warning triggers when:
- Total consecutive > 2× lead offence
- Total effective > statutory maximum

## File Structure
/app
  /page.tsx - Main sentencing interface with step wizard
  /layout.tsx - HMCTS header and page wrapper
  /globals.css - Gov.UK Tailwind configuration
/components
  /steps
    /OffenceSelection.tsx - Step 1: Choose offence
    /CulpabilityHarm.tsx - Step 2: Assess factors
    /FactorAdjustment.tsx - Step 3: Apply adjustments
    /FinalSentence.tsx - Step 4: Guilty plea and finalize
  /SentenceBasket.tsx - Multi-offence management
  /StepIndicator.tsx - Progress visualization
/lib
  /sentencing-matrix.ts - Guideline data (Theft - General only)
  /calculations.ts - Pure calculation functions
  /types.ts - TypeScript interfaces
/docs
  /ARCHITECTURE.md - Technical architecture details
  /SENTENCING_GUIDELINES.md - How guidelines are structured
  /HANDOVER.md - Notes for dev team

## Gov.UK Design Standards
- No rounded corners
- Gov.UK color palette (blue: #1d70b8, green: #00703c)
- Large touch targets (44px minimum)
- Bold headings, 19px body text
- System fonts (no custom fonts)
- High contrast for accessibility

## Prototype Scope
**IN SCOPE:**
- Single offence type (Theft - General)
- Full sentencing workflow
- Multi-offence basket with concurrent/consecutive
- Totality warnings
- Export sentencing remarks

**OUT OF SCOPE:**
- Authentication/authorization
- Backend/database
- Multiple offence types (only Theft)
- Ancillary orders
- Community sentences
- Accessibility compliance (full WCAG)
- DCS/Common Platform integration

## Development Commands
npm install
npm run dev (localhost:3000)
npm run build
npm run lint

## Testing Scenarios
1. Single offence: Medium culpability, Category 2, remorse, early guilty plea
2. Multiple concurrent: 3 thefts, all concurrent
3. Multiple consecutive: 2 thefts, second consecutive
4. Totality warning: 3 offences where consecutive > 2× lead

## Notes for Claude Code
- Always use TypeScript with strict mode
- Follow Gov.UK design patterns (no Material UI / shadcn)
- Calculations must be transparent (show working)
- State management via useState (simple for prototype)
- Comments should explain sentencing logic, not React patterns