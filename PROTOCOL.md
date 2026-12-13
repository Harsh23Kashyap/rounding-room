# Floating-point network review — prospective protocol

## Question and addition

Can a small network-review workflow keep abstract proof outcomes separate from concrete floating-point failures? We will replay two published network shapes and every single-gate deletion, then provide exact, exportable evidence for observed failures. This is a diagnostic extension; it is not a new accumulation algorithm, a proof of sampled correctness, or a reproduction of CAV's timing table.

## Sources

The 28-page CAV2025 paper *Automatic Verification of Floating-Point Accumulation Networks* by David K. Zhang and Alex Aiken has been fully read, including the appendix. Official code is pinned at20f327dcf2e100f5972dcd66fcb5491d14b17ff6, MIT. The current README warns about redesign and proof-strength regressions. That warning must remain visible. A historical snapshot was inspected but has interface inconsistencies; it will not be silently repaired or substituted according to outcomes.

Use unchanged official SELTZOVariable, FPANVerifier class and lemma functions. An AST adapter extracts the class without executing the CLI's external-solver/data-table discovery. It calls the unchanged variable, assumption and TwoSum constraint methods. Fix precision53, set zero exponent−10000, use Z3 QF_LIA with a10,000ms limit per check. Record base satisfiability before a negative-property query to avoid counting vacuous proofs. SAT means an abstract counterexample only. Unknown/timeout is unresolved. Native optional concrete tables are not used; formal soundness of all lemmas is not reverified here.

## Frozen network cohort

Two network shapes from official ddadd.fpan and madd.fpan, before the analysis-only extra gate. Preserve the six ordered gates in each. For each, include the original and all six single-gate deletions:14 networks. In this study every gate executes full TwoSum semantics. The source's fast_two_sum labels are retained as metadata but not used as reduced-operation implementations; we do not claim a fast-instruction reproduction or performance benefit.

## Concrete corpus

Before scoring, freeze1,024 deterministic hash-derived cases in each of three strata (spread exponents, power-of-two boundaries, near cancellation), plus the two analytic examples in paper Equations20/21:3,074 binary64 input quadruples. Input pairs must satisfy nonoverlap under round-to-nearest/ties-to-even. Each case records exact hex floats and source stratum. Input generation must not execute the candidate networks. No outcome-based selection or tuning.

For all14 networks execute each gate using Python binary64 TwoSum. At every gate verify exact rational conservation using Fraction.from_float. Check output nonoverlap and exact relative error against (1+2u)4u² for ddadd-shaped networks and (1+2u)2u² for madd-shaped networks, u=2^-53. These thresholds are author bounds applied as diagnostic targets to authored deletions; they are not proved bounds for mutations. If exact input sum is zero, report absolute error separately and do not divide by zero. All intermediates must be finite; unexpected nonfinite values are retained as failures, not filtered.

## Outcomes

Primary descriptive result: per-network observed counts of output nonoverlap failures and error-target exceedances over the full frozen corpus, with the first source-order witness for each. Record native abstract nonoverlap status alongside, without merging SAT with concrete failure or sample pass with proof. No p-values, general distribution claim or comparative solver timing claim. Gate deletion is diagnostic ablation, not an improvement. A useful outcome can be negative or incomplete.

## Verification

Freeze protocol, inputs, source hashes, runner and independent checker before scoring. Independent checker reconstructs TwoSum using exact rational rounding to binary64 and compares every saved output/failure aggregate, verifies source-order witness selection and traces. Fresh rerun must reproduce all deterministic concrete artifacts. Native solver timing/model order may vary; preserve first outputs rather than replacing them with a nicer rerun. Seal scientific outputs before application work. The application will offer network and case selection, wire-by-wire stage stepping, exact errors and source-bound exports. Validate UI/responsiveness/recovery/exports, publish GitHub/Pages, and compare exact committed/artifact/hosted bytes. No Gmail access or outreach.
