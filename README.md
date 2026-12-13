# Rounding Room

A network review desk that separates property-specific proofs from concrete floating-point failures. Related to *Automatic Verification of Floating-Point Accumulation Networks* by David K. Zhang and Alex Aiken, CAV2025.

Website: https://harsh23kashyap.github.io/rounding-room/

## What was run

Two published network shapes and all12single-gate deletions,3,074frozen authored binary64 inputs,43,036executions. Four variants passed abstract nonoverlap while exceeding diagnostic accuracy targets on actual inputs. Both original shapes had no observed failure. One abstract SAT result had no concrete witness in the corpus and remains unresolved. See [FINDINGS.md](FINDINGS.md).

Every gate uses full TwoSum semantics, including source gates labelled fast_two_sum. This is not shortened FastTwoSum instruction reproduction, new algorithm discovery, production validation or a CAV timing reproduction. The official pinned source warns about ongoing lemma-system redesign/proof-strength regressions; that limitation is preserved.

Protocol, source, inputs, runner and independent checker were frozen atf1f7fd5 before scoring. All43,036outputs were independently reconstructed using rational round/residual arithmetic; a fresh concrete run reproduced output bytes.

## Use

Choose a network, load a witness or case ID, step or play the circuit once, inspect exact errors and export a JSON review or CSV trace. Notes stay in local browser storage until cleared. The browser's exact-integer error engine matches all saved scientific records.

## Verify locally

```
python study/check_site.py
node study/check_engine.mjs
python study/check_concrete.py
python -m http.server 4557 --directory website
```

Scientific reproduction uses Python3.14 and requirements.lock. `study/run_concrete.py` rewrites concrete artifacts; compare with their evidence seals. `study/run_abstract.py` preserves first solver results; solver timing and model serialization may vary. Native abstraction soundness is inherited from the official implementation, not reproved here.

## Sources and licenses

Paper: https://theory.stanford.edu/~aiken/publications/papers/cav25.pdf

Official source: https://github.com/dzhang314/FPANVerifier/tree/20f327dcf2e100f5972dcd66fcb5491d14b17ff6

Unchanged official files are in vendor/fpan with the original MIT license and attribution. A class-only AST adapter avoids executing external-solver discovery and optional data-table loading; variable/assumption/constraint methods remain unchanged. No endorsement or collaboration is implied. Full repository/lemma-verification coverage is not claimed; reading scope is recorded separately.
