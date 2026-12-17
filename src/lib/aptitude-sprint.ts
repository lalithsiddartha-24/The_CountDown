export type AptPhase =
  | "Phase 1 · Core Arithmetic"
  | "Phase 2 · Algebra, Counting & DI"
  | "Phase 3 · Logical & Verbal"
  | "Phase 4 · Speed Mocks (<50d Finish)";

export interface AptDay {
  id: string;
  day: number;
  phase: AptPhase;
  title: string;
  focus: string;
  shortcut: string;
}

export const APTITUDE_SPRINT: AptDay[] = [
  // Phase 1: Days 1-14
  { id: "apt-01", day: 1, phase: "Phase 1 · Core Arithmetic", title: "Percentages & Fraction Equivalents", focus: "1/2..1/16 conversions, successive % change", shortcut: "x% of y = y% of x; net change = a + b + ab/100" },
  { id: "apt-02", day: 2, phase: "Phase 1 · Core Arithmetic", title: "Profit, Loss & Discounts", focus: "CP/SP/MP, dishonest dealer, successive discounts", shortcut: "SP = CP(1 ± P/L); MP(1 - d) = CP(1 + p)" },
  { id: "apt-03", day: 3, phase: "Phase 1 · Core Arithmetic", title: "Simple & Compound Interest", focus: "2-yr & 3-yr CI-SI difference, installments", shortcut: "2-yr CI − SI = P(r/100)²" },
  { id: "apt-04", day: 4, phase: "Phase 1 · Core Arithmetic", title: "Ratio, Proportion & Partnerships", focus: "Merging ratios, investment × time profit split", shortcut: "Scale common term by LCM; profit ∝ capital × time" },
  { id: "apt-05", day: 5, phase: "Phase 1 · Core Arithmetic", title: "Averages & Weighted Mean", focus: "Age problems, replacement/new entry shift", shortcut: "New value = Old avg ± (N × shift)" },
  { id: "apt-06", day: 6, phase: "Phase 1 · Core Arithmetic", title: "Mixtures & Alligation", focus: "2-component blending, repeated dilution", shortcut: "Cross-difference ratio; left = C(1 − x/C)ⁿ" },
  { id: "apt-07", day: 7, phase: "Phase 1 · Core Arithmetic", title: "Time & Work (Efficiency & LCM)", focus: "Combined work, alternate days, leaving early", shortcut: "Assume total work = LCM(days); M₁D₁H₁/W₁ = M₂D₂H₂/W₂" },
  { id: "apt-08", day: 8, phase: "Phase 1 · Core Arithmetic", title: "Pipes, Cisterns & Wages", focus: "Inlet/outlet leaks, wage split by work done", shortcut: "Negative rate for leak pipes; wage ∝ efficiency when time equal" },
  { id: "apt-09", day: 9, phase: "Phase 1 · Core Arithmetic", title: "Time, Speed & Distance", focus: "Average speed, relative speed, km/h ↔ m/s", shortcut: "Avg speed (equal dist) = 2ab/(a+b); × 5/18 for m/s" },
  { id: "apt-10", day: 10, phase: "Phase 1 · Core Arithmetic", title: "Trains, Boats & Circular Tracks", focus: "Crossing poles/platforms, upstream/downstream, meetings", shortcut: "Same dir = |v₁ − v₂|; first meeting on circle = L / |v₁ ± v₂|" },
  { id: "apt-11", day: 11, phase: "Phase 1 · Core Arithmetic", title: "Number System & Unit Digits", focus: "Factors, trailing zeros, cyclicity of powers", shortcut: "Trailing zeros in n! = ⌊n/5⌋ + ⌊n/25⌋ + ..." },
  { id: "apt-12", day: 12, phase: "Phase 1 · Core Arithmetic", title: "Divisibility & Remainders", focus: "Euler/Fermat remainder tricks, negative remainders", shortcut: "Use −1 remainder trick: (a±1)ⁿ mod a" },
  { id: "apt-13", day: 13, phase: "Phase 1 · Core Arithmetic", title: "HCF & LCM Applications", focus: "Bell ringing, tile sizing, remainder cases", shortcut: "HCF × LCM = A × B; fraction LCM = LCM(num)/HCF(den)" },
  { id: "apt-14", day: 14, phase: "Phase 1 · Core Arithmetic", title: "Arithmetic Sprint Check (Timed 25Q)", focus: "Mixed arithmetic 30-min timed drill + review", shortcut: "Target ≤ 65 sec/question; skip & return on trap algebra" },

  // Phase 2: Days 15-26
  { id: "apt-15", day: 15, phase: "Phase 2 · Algebra, Counting & DI", title: "Linear & Quadratic Equations", focus: "Word-to-equation, roots sum/product, inequalities", shortcut: "α+β = −b/a, αβ = c/a; test boundary signs" },
  { id: "apt-16", day: 16, phase: "Phase 2 · Algebra, Counting & DI", title: "AP, GP & Special Series", focus: "nth term, sum, AM/GM relation", shortcut: "Sum AP = n/2(a + l); AM ≥ GM for positive numbers" },
  { id: "apt-17", day: 17, phase: "Phase 2 · Algebra, Counting & DI", title: "Logarithms, Surds & Indices", focus: "Base change, power simplification, log equations", shortcut: "log_a(b) = log(b)/log(a); a^(log_a x) = x" },
  { id: "apt-18", day: 18, phase: "Phase 2 · Algebra, Counting & DI", title: "Permutations & Combinations I", focus: "Gap/tie method, digits, word arrangements", shortcut: "Tie together = 1 unit; circular = (n − 1)!" },
  { id: "apt-19", day: 19, phase: "Phase 2 · Algebra, Counting & DI", title: "Permutations & Combinations II", focus: "Identical distribution (stars & bars), committees", shortcut: "Non-negative solutions = C(n + r − 1, r − 1)" },
  { id: "apt-20", day: 20, phase: "Phase 2 · Algebra, Counting & DI", title: "Probability & Bayes Basics", focus: "Dice, cards, balls, 'at least one' complement", shortcut: "P(at least 1) = 1 − P(none)" },
  { id: "apt-21", day: 21, phase: "Phase 2 · Algebra, Counting & DI", title: "Set Theory & Venn Diagrams", focus: "2-set & 3-set inclusion-exclusion, min/max overlap", shortcut: "|A∪B∪C| = Σ|A| − Σ|A∩B| + |A∩B∩C|" },
  { id: "apt-22", day: 22, phase: "Phase 2 · Algebra, Counting & DI", title: "Geometry Essentials", focus: "Triangles, similarity, circle chords & tangents", shortcut: "3-4-5, 5-12-13 triplets; angle at center = 2 × circumference" },
  { id: "apt-23", day: 23, phase: "Phase 2 · Algebra, Counting & DI", title: "Mensuration (2D & 3D)", focus: "Area/perimeter scaling, cylinder/cone/sphere melting", shortcut: "Equate volumes on melting; area scales as k²" },
  { id: "apt-24", day: 24, phase: "Phase 2 · Algebra, Counting & DI", title: "DI: Tables, Bar & Line Charts", focus: "Rapid % growth, ratio approximations", shortcut: "Round to 2 significant digits when options differ >5%" },
  { id: "apt-25", day: 25, phase: "Phase 2 · Algebra, Counting & DI", title: "DI: Pie Charts & Caselets", focus: "Degree ↔ % conversion, multi-chart cross lookup", shortcut: "1% = 3.6°; convert only final ratio rather than raw values" },
  { id: "apt-26", day: 26, phase: "Phase 2 · Algebra, Counting & DI", title: "Algebra & DI Sprint Check (Timed 25Q)", focus: "P&C, Probability, Mensuration & 2 DI sets", shortcut: "Spend 90s scanning DI table totals before first question" },

  // Phase 3: Days 27-37
  { id: "apt-27", day: 27, phase: "Phase 3 · Logical & Verbal", title: "Syllogisms & Venn Logic", focus: "All/Some/No/Only a few, either-or pairs", shortcut: "Draw minimal Venn; check 'possibility' across valid diagrams" },
  { id: "apt-28", day: 28, phase: "Phase 3 · Logical & Verbal", title: "Seating Arrangement (Linear & Circular)", focus: "Facing inward/outward, multi-variable puzzles", shortcut: "Fix definitive constraint first; branch only when ≤2 cases" },
  { id: "apt-29", day: 29, phase: "Phase 3 · Logical & Verbal", title: "Blood Relations & Coded Relations", focus: "Family tree symbols, pointing-to-photo chains", shortcut: "Draw generation rows (+ male, − female, = spouse)" },
  { id: "apt-30", day: 30, phase: "Phase 3 · Logical & Verbal", title: "Direction Sense & Order/Ranking", focus: "Shadow at sunrise/sunset, rank from left/right", shortcut: "Total = Left + Right − 1; N/E/S/W coordinate tracking" },
  { id: "apt-31", day: 31, phase: "Phase 3 · Logical & Verbal", title: "Number/Letter Series & Coding-Decoding", focus: "Difference of differences, alternate series, shifts", shortcut: "Check diff → 2nd diff → ×n±k → primes/squares" },
  { id: "apt-32", day: 32, phase: "Phase 3 · Logical & Verbal", title: "Clocks & Calendars", focus: "Angle between hands, gain/loss, odd days", shortcut: "Angle = |30H − 5.5M|; 400 yrs = 0 odd days" },
  { id: "apt-33", day: 33, phase: "Phase 3 · Logical & Verbal", title: "Data Sufficiency & Cryptarithmetic", focus: "Statement I alone vs II alone vs both", shortcut: "Never combine I & II before testing each independently" },
  { id: "apt-34", day: 34, phase: "Phase 3 · Logical & Verbal", title: "Reading Comprehension Speed Drill", focus: "Main idea, inference, tone, elimination", shortcut: "Read Q1 first or skim topic sentences; avoid extreme words" },
  { id: "apt-35", day: 35, phase: "Phase 3 · Logical & Verbal", title: "Grammar: Error Spotting & Sentence Correction", focus: "Subject-verb agreement, modifiers, parallelism, tenses", shortcut: "Strip prepositional phrases to find true subject" },
  { id: "apt-36", day: 36, phase: "Phase 3 · Logical & Verbal", title: "Para-jumbles, Cloze & Vocabulary", focus: "Mandatory pairs, pronoun links, context clues", shortcut: "Spot opening independent sentence + noun→pronoun chains" },
  { id: "apt-37", day: 37, phase: "Phase 3 · Logical & Verbal", title: "Logical & Verbal Sprint Check (Timed 30Q)", focus: "Mixed LR + Verbal under 35 minutes", shortcut: "Flag long seating puzzles if stuck >2.5 mins" },

  // Phase 4: Days 38-45
  { id: "apt-38", day: 38, phase: "Phase 4 · Speed Mocks (<50d Finish)", title: "TCS NQT Pattern Mock 1", focus: "Foundation + Advanced Quant & Reasoning", shortcut: "Focus on accuracy in negative-free / high-weight sections" },
  { id: "apt-39", day: 39, phase: "Phase 4 · Speed Mocks (<50d Finish)", title: "TCS NQT Pattern Mock 2 + Error Log", focus: "Fix slow topics from Mock 1 immediately", shortcut: "Tag every miss: concept gap vs silly calc vs time-out" },
  { id: "apt-40", day: 40, phase: "Phase 4 · Speed Mocks (<50d Finish)", title: "Infosys / SP Pattern Mock 1", focus: "Cryptarithmetic, puzzles, medium-hard Quant", shortcut: "Master digit-carry logic for cryptarithmetic" },
  { id: "apt-41", day: 41, phase: "Phase 4 · Speed Mocks (<50d Finish)", title: "Infosys Pattern Mock 2 + Pseudo-code Drill", focus: "DI + Puzzles + dry-run output questions", shortcut: "Trace loop invariants & bitwise ops cleanly" },
  { id: "apt-42", day: 42, phase: "Phase 4 · Speed Mocks (<50d Finish)", title: "Accenture / Cognizant Speed Mock 1", focus: "High-speed elimination across Quant/LR/Verbal", shortcut: "Use option-backsubstitution on age/ratio/equation Qs" },
  { id: "apt-43", day: 43, phase: "Phase 4 · Speed Mocks (<50d Finish)", title: "Accenture / Cognizant Speed Mock 2", focus: "Abstract/visual reasoning + verbal accuracy", shortcut: "Track rotation/mirror/element-count rules separately" },
  { id: "apt-44", day: 44, phase: "Phase 4 · Speed Mocks (<50d Finish)", title: "Weak-Spot Rapid Revision & Formula Sheet", focus: "Re-solve top 20 missed questions from past mocks", shortcut: "Review P&C, CI, TSD, Syllogisms & DI shortcuts" },
  { id: "apt-45", day: 45, phase: "Phase 4 · Speed Mocks (<50d Finish)", title: "Final Full-Length Placement Mock", focus: "Full exam simulation under strict timer (<50d complete!)", shortcut: "Lock in target >85% accuracy across all sections" },
];
