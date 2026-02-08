Create docs/SENTENCING_GUIDELINES.md:

# Sentencing Guidelines Implementation

## Overview
This document explains how Sentencing Council guidelines are structured and implemented in the app.

## Guideline Structure

### Step 1: Determine Offence Category

Every offence has a matrix:
- **Culpability** (vertical axis): High / Medium / Lesser
- **Harm** (horizontal axis): Categories 1-4

#### Culpability Factors

**High Culpability:**
- Sophisticated planning or organization
- Abuse of position of power or trust
- Targeting of vulnerable victim
- Use of force, threats or intimidation

**Medium Culpability:**
- Some degree of planning
- Other cases not in high/lesser

**Lesser Culpability:**
- Impulsive action
- Little or no planning
- Mental disorder/learning disability reducing culpability

#### Harm Categories

Based on financial loss + additional harm:

**Category 1:**
- Loss > £100,000, OR
- Loss £10,000-£100,000 with significant additional harm

**Category 2:**
- Loss £10,000-£100,000, OR
- Loss £500-£10,000 with significant additional harm

**Category 3:**
- Loss £500-£10,000, OR
- Loss < £500 with significant additional harm

**Category 4:**
- Loss < £500 with little or no additional harm

**Significant Additional Harm:**
- Sentimental value to victim
- Consequential financial harm
- High level of inconvenience
- Emotional distress
- Fear/loss of confidence caused

### Step 2: Starting Point & Range

Each matrix cell has:
1. **Starting point** - Initial sentence before adjustments
2. **Category range** - Acceptable sentence range for that category

Example (Theft - General, Category 2B):
- Starting point: 18 months custody
- Range: Low level community order – 2 years custody

### Step 3: Aggravating & Mitigating Factors

#### Statutory Aggravating Factors
- Previous convictions (relevant to current offence)
- Offence committed on bail
- Offence motivated by hostility (race/religion/disability/sexual orientation/transgender)

#### Other Aggravating Factors
- Planning/sophisticated nature
- Targeting vulnerable victim
- Abuse of position of trust/authority
- Commission of offence in a domestic context
- Offence part of a group
- Attempts to conceal/dispose of evidence
- High value goods (even if not reflected in harm category)
- Offences taken into consideration (TICs)

#### Mitigating Factors
- No previous convictions or no relevant/recent convictions
- Remorse
- Good character and/or exemplary conduct
- Serious medical conditions requiring urgent/ongoing treatment
- Age and/or lack of maturity affecting responsibility
- Mental disorder or learning disability
- Sole or primary carer for dependent relatives
- Determination to address addiction/offending behavior

### Step 4: Reduction for Guilty Plea

**Timing-based reductions:**
- First stage of proceedings: 1/3 reduction (33%)
- After trial date set: 1/4 reduction (25%)
- First day of trial: 1/10 reduction (10%)
- During trial: < 1/10 (judicial discretion)

Applied to sentence **after** Step 3 adjustments.

### Step 5: Totality Principle

When sentencing for multiple offences:

**Concurrent sentences:** Run at same time (take longest)
**Consecutive sentences:** Run back-to-back (add together)

**Totality assessment:**
1. Consider aggregate length of all sentences
2. Is total sentence just and proportionate?
3. If total is excessive, adjust individual sentences

**Warning triggers in our app:**
- Consecutive total > 2× lead offence starting point
- Total effective > statutory maximum for lead offence

### Step 6: Ancillary Orders (Not in prototype)

- Compensation orders
- Confiscation orders
- Deprivation orders
- Restraining orders

## Implementation in Code

### Sentencing Matrix Data Structure
```typescript
{
  'theft-general': {
    name: 'Theft - General',
    act: 'Theft Act 1968, s.1',
    maxSentenceMonths: 84, // 7 years
    categories: {
      'high-1': {
        label: 'Category 1A',
        startingPointMonths: 60,
        rangeText: '2 years 6 months – 6 years custody',
        rangeLowMonths: 30,
        rangeHighMonths: 72
      },
      // ... 11 more categories
    },
    aggravatingFactors: [
      {
        id: 'prev-convictions',
        label: 'Previous convictions',
        statutory: true,
        typicalAdjustmentMonths: 3,
        description: 'Relevant to this offence'
      },
      // ... more factors
    ],
    mitigatingFactors: [
      // ... similar structure
    ]
  }
}
```

### Calculation Logic
```typescript
// 1. Matrix lookup
function getStartingPoint(offence, culpability, harm) {
  const key = `${culpability}-${harm}`;
  return matrix[offence].categories[key];
}

// 2. Factor adjustments
function calculateAdjusted(base, aggFactors, mitFactors) {
  const aggTotal = sum(aggFactors.map(f => f.months));
  const mitTotal = sum(mitFactors.map(f => f.months));
  return Math.max(0, base + aggTotal - mitTotal);
}

// 3. Guilty plea
function applyGuiltyPlea(adjusted, percent) {
  const reduction = Math.floor(adjusted * (percent / 100));
  return adjusted - reduction;
}

// 4. Totality
function calculateTotality(basket) {
  const lead = basket[0];
  const concurrent = Math.max(...basket.filter(b => b.concurrent).map(b => b.months));
  const consecutive = sum(basket.filter(b => !b.concurrent).map(b => b.months));
  
  return {
    concurrentTotal: concurrent,
    consecutiveTotal: consecutive,
    totalEffective: concurrent + consecutive,
    warning: consecutive > (lead.months * 2)
  };
}
```

## Edge Cases & Special Rules

### When Starting Point is "Discharge"
- Some lesser culpability + low harm = discharge
- Means conditional/absolute discharge (no custody)
- Can still have aggravating factors move into community order range

### Community Order Levels
- Low level: 40-80 hours unpaid work or curfew 2-12 hours/day
- Medium level: 80-150 hours unpaid work or curfew 12-16 hours/day
- High level: 150-300 hours unpaid work or curfew 16-20 hours/day

### Suspended Sentences
- Custody of < 2 years can be suspended
- Additional requirements during suspension period
- (Not implemented in prototype)

### Statutory Maximums
- Cannot exceed maximum for offence type
- Maximums can change with legislation updates
- Use offence date, not sentencing date, to determine applicable max

## Data Sources

- Sentencing Council: https://sentencingcouncil.org.uk/
- Definitive Guidelines published as PDFs
- No structured data API available (as of prototype date)
- Manual extraction required for production database

## Future Enhancements

1. **Guideline versioning** - Track effective dates
2. **Ancillary orders** - Compensation, restraining orders
3. **Suspended sentences** - Additional workflow
4. **Community sentences** - Different calculation paths
5. **Youth sentencing** - Separate guidelines entirely
6. **Automatic updates** - API integration with Sentencing Council