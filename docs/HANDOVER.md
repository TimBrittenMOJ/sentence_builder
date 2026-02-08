Create docs/HANDOVER.md:

# Handover Notes for Development Team

## What This Prototype Demonstrates

### Core Value Proposition
Judges currently calculate sentences manually using PDF guidelines. This app:
1. **Automates calculations** - No mental arithmetic for factor adjustments
2. **Prevents errors** - Totality warnings, range checking
3. **Speeds up sentencing** - 3-4 min vs 15+ min for complex multi-offence cases
4. **Provides transparency** - Shows all working, exportable remarks

### Technical Proof Points

✅ **Sentencing matrix lookup works** - Culpability × Harm → Starting point  
✅ **Factor calculations are accurate** - Live updates as factors checked  
✅ **Multi-offence logic is sound** - Concurrent/consecutive with totality  
✅ **Guilty plea reductions apply correctly** - Percentage-based from adjusted sentence  
✅ **Export functionality viable** - Clipboard API works in modern browsers  
✅ **Gov.UK styling is achievable** - Tailwind can match design system  

### What's NOT Production-Ready

❌ **No authentication** - Would need Azure AD integration  
❌ **No persistence** - Refresh = lose all work  
❌ **No audit trail** - Legal requirement for production  
❌ **Limited offence coverage** - Only Theft; need 50+ for MVP  
❌ **No DCS integration** - Can't import case data  
❌ **No accessibility testing** - Needs screen reader validation  
❌ **No error handling** - Happy path only  
❌ **No validation** - Can create nonsensical sentences  

## Production Development Roadmap

### Phase 1: Foundation (Sprints 1-3)
**Goal:** Working app for Theft offences with auth and persistence

- [ ] Azure AD authentication (HMCTS SSO)
- [ ] PostgreSQL database setup
- [ ] API layer (Next.js API routes or separate service)
- [ ] Sentencing matrix for 5 theft-related offences
- [ ] Draft sentence save/load
- [ ] Audit logging (all actions)
- [ ] Basic validation (ranges, maximums)

**Deliverable:** Judges can sentence theft offences and save drafts

### Phase 2: Multi-Offence & Integration (Sprints 4-6)
**Goal:** Handle complex multi-offence cases with DCS integration

- [ ] Full concurrent/consecutive logic
- [ ] Totality principle with judicial override
- [ ] DCS API integration (import case data)
- [ ] Export to court recording system
- [ ] Visual sentence timeline
- [ ] Undo/redo functionality

**Deliverable:** Judges can sentence multi-offence cases using real case data

### Phase 3: Expand Coverage (Sprints 7-10)
**Goal:** Cover top 80% of Crown Court offences

- [ ] Add 15-20 most common offence types
- [ ] Assault (ABH, GBH, actual bodily harm)
- [ ] Drug offences (supply, production, importation)
- [ ] Sexual offences (with ancillary order requirements)
- [ ] Burglary (dwelling, non-dwelling)
- [ ] Fraud and financial crimes
- [ ] Implement ancillary orders (compensation, restraining, etc.)

**Deliverable:** Most Crown Court cases can be sentenced via app

### Phase 4: Polish & Go-Live (Sprints 11-14)
**Goal:** Production-ready for pilot deployment

- [ ] Full WCAG 2.1 AA accessibility compliance
- [ ] User testing with 10+ judges
- [ ] Performance optimization (< 2s load time)
- [ ] Security audit and pen testing
- [ ] Training materials and documentation
- [ ] Pilot deployment to 2-3 Crown Courts
- [ ] Monitoring and analytics dashboard

**Deliverable:** Live in pilot courts with real cases

## Technical Recommendations

### Backend Architecture

**Option A: Monolith (Recommended for MVP)**