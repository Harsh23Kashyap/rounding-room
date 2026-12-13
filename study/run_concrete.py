from pathlib import Path
from fractions import Fraction as F
import json,math
R=Path(__file__).resolve().parent
inputs=json.loads((R/'inputs.json').read_text());networks=json.loads((R/'networks.json').read_text())
def two_sum(x,y):
 s=x+y;xe=s-y;ye=s-xe;dx=x-xe;dy=y-ye;e=dx+dy
 assert all(math.isfinite(v)for v in [s,xe,ye,dx,dy,e])
 assert F(x)+F(y)==F(s)+F(e)
 return s,e
summaries=[]
with (R/'concrete.jsonl').open('w')as output:
 for net in networks:
  summary={'network':net['id'],'cases':len(inputs),'nonoverlap_failures':0,'error_target_exceedances':0,'zero_exact_sum_cases':0,'first_nonoverlap_witness':None,'first_error_witness':None}
  for item in inputs:
   wires=[float.fromhex(v)for v in item['inputs']];exact=sum(map(F,wires),F());trace=[[v.hex()for v in wires]]
   for a,b in net['gates']:
    wires[a],wires[b]=two_sum(wires[a],wires[b]);trace.append([v.hex()for v in wires])
   error=abs(F(wires[0])+F(wires[1])-exact);nonoverlap=wires[0]+wires[1]==wires[0]
   target=(1+F(2,2**53))*F(4 if net['family']=='ddadd'else 2,2**106)
   exceeds=error>abs(exact)*target if exact else False
   if not exact:summary['zero_exact_sum_cases']+=1
   if not nonoverlap:
    summary['nonoverlap_failures']+=1
    if summary['first_nonoverlap_witness']is None:summary['first_nonoverlap_witness']={'case':item['id'],'trace':trace}
   if exceeds:
    summary['error_target_exceedances']+=1
    if summary['first_error_witness']is None:summary['first_error_witness']={'case':item['id'],'trace':trace}
   output.write(json.dumps({'network':net['id'],'case':item['id'],'outputs':[v.hex()for v in wires],'absolute_error':str(error),'relative_error':str(error/abs(exact))if exact else None,'nonoverlap':nonoverlap,'target_exceeded':exceeds},separators=(',',':'))+'\n')
  summaries.append(summary);print(net['id'],'complete',flush=True)
(R/'concrete-summary.json').write_text(json.dumps(summaries,indent=2)+'\n')
