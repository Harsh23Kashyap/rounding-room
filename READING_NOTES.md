# FPAN source review

The 28-page CAV paper was fully read, including all references and the appendix. SELTZO is sound but incomplete: abstract SAT is not a concrete counterexample. ddadd is bounded to the nearest bit by about4u² (the known tighter3u² result is acknowledged); madd about2u². No new claim should erase that distinction. Fig7 adds an analysis-only gate for discarded errors.

The appendix SE-I uses a less-than inequality where the reviewed source uses greater-than. Its final SETZ-4 is duplicated/incomplete in extracted text. These are source/transcription discrepancies, not established unsoundness of the implementation.

Current official code is pinned20f327dcf2e100f5972dcd66fcb5491d14b17ff6 (2026-11-25), MIT. Its README explicitly warns about lemma-system redesign and temporary proof-strength regressions. Native verification is therefore a current-source diagnostic, not a faithful CAV-timing reproduction. Missing optional concrete-data tables must not be called verified.

A dated pre-July2025 snapshot8d56aeabb07727f81d1d27444a3b4c1ab98eede4 was inspected, not selected by outcomes. It lacks README/new .fpan names and has a class file importing old function names inconsistent with its lemma definitions. No fixes have been applied or execution attempted there. Current source will be the explicit baseline; historical snapshot files remain local evidence.

Full current README/license/examples/verify_fpan.py read. Full historical verify_fpan.py/smt_utils.py/SE/SELTZO lemmas read; SETZ lines1–180 only. No full repository or full lemma formal-verification coverage claimed. No scientific run yet.
