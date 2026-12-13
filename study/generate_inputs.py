from pathlib import Path
from hashlib import sha256
import math,json
R=Path(__file__).resolve().parent
rows=[]
for stratum in ['spread','boundary','cancellation']:
 for i in range(1024):
  h=sha256(f'fpan-review-v1:{stratum}:{i}'.encode()).digest()
  exponent=int.from_bytes(h[:2],'big')%41-20
  a=math.ldexp(1+int.from_bytes(h[2:9],'big')%2**52/2**52,exponent)
  if h[9]&1:a=-a
  b=math.ldexp(1+int.from_bytes(h[10:17],'big')%2**52/2**52,int.from_bytes(h[17:19],'big')%41-20)
  if h[19]&1:b=-b
  if stratum=='boundary':
   a=math.ldexp(1.,exponent)
   for _ in range(h[20]%3):a=math.nextafter(a, math.inf if h[21]&1 else 0.)
  if stratum=='cancellation':
   b=-a
   for _ in range(h[20]%5):b=math.nextafter(b,math.inf if h[21]&1 else -math.inf)
  c=math.ulp(a)*(h[22]%5-2)/8
  d=math.ulp(b)*(h[23]%5-2)/8
  assert a+c==a and b+d==b
  rows.append({'id':len(rows),'stratum':stratum,'inputs':[x.hex()for x in [a,b,c,d]]})
u=2.**-53
for name,values in [('paper_eq20',[1.,-.5+u/2,u-u*u,-u*u/2+u**3]),('paper_eq21',[1+2*u,-u,-u/2-2*u*u,-u*u/2-u**3])]:
 a,b,c,d=values;assert a+c==a and b+d==b
 rows.append({'id':len(rows),'stratum':name,'inputs':[x.hex()for x in values]})
(R/'inputs.json').write_text(json.dumps(rows,indent=2)+'\n')
networks=[]
for name,gates in [('ddadd',[[0,1],[2,3],[1,2],[0,1],[1,3],[0,1]]),('madd',[[0,1],[2,3],[0,2],[1,3],[1,2],[0,1]])]:
 for deleted in [None,*range(6)]:
  networks.append({'id':name+('-original'if deleted is None else f'-delete-{deleted+1}'),'family':name,'deleted_gate':None if deleted is None else deleted+1,'gates':[g for i,g in enumerate(gates)if i!=deleted]})
(R/'networks.json').write_text(json.dumps(networks,indent=2)+'\n')
print(len(rows),'inputs;',len(networks),'networks; no network scoring executed')
