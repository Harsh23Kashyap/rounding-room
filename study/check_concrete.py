from pathlib import Path
from fractions import Fraction
import json
R=Path(__file__).resolve().parent
inputs=json.loads((R/'inputs.json').read_text());nets={r['id']:r for r in json.loads((R/'networks.json').read_text())};summary={r['network']:r for r in json.loads((R/'concrete-summary.json').read_text())};counts={k:[0,0,0,None,None]for k in nets};seen=set()
assert len(inputs)==3074 and len(nets)==14
for item in inputs:
 a,b,c,d=map(float.fromhex,item['inputs']);assert float(Fraction(a)+Fraction(c))==a and float(Fraction(b)+Fraction(d))==b
for line in (R/'concrete.jsonl').open():
 row=json.loads(line);key=row['network'],row['case'];assert key not in seen;seen.add(key);net=nets[row['network']];item=inputs[row['case']];w=list(map(float.fromhex,item['inputs']));exact=sum(map(Fraction,w),Fraction());trace=[[v.hex()for v in w]]
 for a,b in net['gates']:
  total=Fraction(w[a])+Fraction(w[b]);hi=float(total);lo=float(total-Fraction(hi));assert Fraction(hi)+Fraction(lo)==total;w[a],w[b]=hi,lo;trace.append([v.hex()for v in w])
 assert row['outputs']==[v.hex()for v in w]
 err=abs(sum(map(Fraction,w[:2]),Fraction())-exact);assert Fraction(row['absolute_error'])==err
 assert (row['relative_error']is None)==(exact==0)
 if exact:assert Fraction(row['relative_error'])==err/abs(exact)
 overlap=float(Fraction(w[0])+Fraction(w[1]))!=w[0];target=(1+Fraction(1,2**52))*Fraction(1,2**(104 if net['family']=='ddadd'else 105));exceeds=err>abs(exact)*target if exact else False
 assert row['nonoverlap']==(not overlap)and row['target_exceeded']==exceeds
 c=counts[row['network']];c[0]+=overlap;c[1]+=exceeds;c[2]+=not bool(exact)
 for index,failed,field in [(3,overlap,'first_nonoverlap_witness'),(4,exceeds,'first_error_witness')]:
  if failed and c[index]is None:
   c[index]=item['id'];assert summary[row['network']][field]=={'case':item['id'],'trace':trace}
assert len(seen)==14*3074
for k,c in counts.items():
 s=summary[k];assert [s['nonoverlap_failures'],s['error_target_exceedances'],s['zero_exact_sum_cases']]==c[:3]
 for field,index in [('first_nonoverlap_witness',3),('first_error_witness',4)]:
  if c[index]is None:assert s[field]is None
print('PASS: all43,036 outputs reconstructed with exact rational round/residual; aggregate failures and first witness traces equal')
