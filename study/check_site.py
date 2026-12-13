from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parent.parent
for seal in ['EVIDENCE_SEAL.json','INPUT_FREEZE.json']:
 for p,h in json.loads((R/seal).read_text()).items():assert hashlib.sha256((R/p).read_bytes()).hexdigest()==h,p
site=json.loads((R/'website/data.json').read_text())
for key,file in [('inputs','inputs.json'),('networks','networks.json'),('concrete','concrete-summary.json')]:assert site[key]==json.loads((R/'study'/file).read_text())
a=json.loads((R/'study/abstract-results.json').read_text())
for r in a:r.pop('abstract_model',None)
assert site['abstract']==a
assert (R/'website/third-party-license.txt').read_bytes()==(R/'vendor/fpan/LICENSE').read_bytes()
print('PASS: all frozen inputs/science seals, full application projection and MIT notice')
