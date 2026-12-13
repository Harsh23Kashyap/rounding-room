# A proof is only as broad as its property

We reviewed two published double-double accumulation network shapes and all12single-gate deletions. Every gate used full TwoSum semantics; fast-labelled source gates were not executed as shortened FastTwoSum implementations. This is a source-bound diagnostic, not a new algorithm or full CAV reproduction. Protocol, source,3,074inputs, runner and checker were frozen atf1f7fd5 before scoring.

## Actual results

The current official SELTZO implementation proved output nonoverlap for12of14networks atprecision53. Both original shapes passed. Its two remaining SAT outcomes are abstract counterexamples, not concrete floating-point failures. Every base constraint system was separately satisfiable. No query timed out. The upstream README warns about ongoing lemma redesign and possible proof-strength regressions; those warnings remain applicable. We did not reverify the formal soundness of all source lemmas.

Over43,036network/input executions (14×3,074), an exact rational checker reconstructed every output and verified every first witness trace and aggregate. Both original shapes had zero observed nonoverlap failures and zero error-target exceedances. This is finite testing, not a proof of their error bounds.

Four deletion variants passed the abstract nonoverlap property but exceeded their corresponding author-derived diagnostic error targets: ddadd-delete-1(2,622cases), ddadd-delete-3(2,775), madd-delete-1(2,481), madd-delete-5(1,927). Nonoverlap is therefore insufficient as a stand-alone review gate for these authored mutations. This does not refute the paper, which treats accuracy as a separate property.

Deleting the final gate from madd produced264observed nonoverlap failures and an abstract SAT outcome. Deleting the final gate from ddadd also produced abstract SAT, but no nonoverlap failure in this corpus: it remains unresolved. The other seven mutations had no observed failure of either concrete target; no correctness claim follows. Every network had43exact-zero-sum cases, where relative error was left undefined and absolute error retained.

## Practical addition

The planned review desk joins each property-specific proof outcome with concrete, exact replay traces and exports. A reviewer can distinguish a proved nonoverlap property, an actual error witness, and a test corpus that found nothing. This is a testing and evidence-handoff contribution. No better accumulation algorithm, solver speedup, general mutation-detection rate, or production validation is claimed.

## Verification and limits

A fresh concrete execution reproduced both result artifacts byte for byte. The independent checker uses exact rational addition, correctly rounded conversion to binary64, and exact residuals rather than repeating the six-operation TwoSum implementation. Inputs are authored hash-derived normal-range binary64 values plus two published analytic examples; they are not real workloads or exhaustive floats. No overflow, underflow or nonfinite arithmetic occurred. Abstract solve times are local observations, not comparable with the paper’s hardware or timings.
