from pathlib import Path
import ast,json,sys,time
R=Path(__file__).resolve().parent
V=R.parent/'vendor/fpan';sys.path.insert(0,str(V))
import z3
from seltzo_variables import SELTZOVariable,GLOBAL_PRECISION,GLOBAL_ZERO_EXPONENT
from setz_lemmas import setz_two_sum_lemmas
from seltzo_lemmas import seltzo_two_sum_lemmas
source=ast.parse((V/'verify_fpan.py').read_text());node=next(n for n in source.body if isinstance(n,ast.ClassDef)and n.name=='FPANVerifier')
context={'z3':z3,'SELTZOVariable':SELTZOVariable,'GLOBAL_PRECISION':GLOBAL_PRECISION,'GLOBAL_ZERO_EXPONENT':GLOBAL_ZERO_EXPONENT,'setz_two_sum_lemmas':setz_two_sum_lemmas,'seltzo_two_sum_lemmas':seltzo_two_sum_lemmas,'FLOAT16_PRECISION':11,'INTERNAL_SEPARATOR':'__','CHECK_FAST_TWO_SUM':False,**{'Z3_'+name:z3.IntVal(i)for i,name in enumerate(['ZERO','ONE','TWO','THREE'])}}
exec(compile(ast.Module(body=[node],type_ignores=[]),str(V/'verify_fpan.py'),'exec'),context)
results=[]
for net in json.loads((R/'networks.json').read_text()):
 verifier=context['FPANVerifier']();verifier.solver.set(timeout=10000,random_seed=0);verifier.solver.add(GLOBAL_PRECISION==53,GLOBAL_ZERO_EXPONENT==-10000)
 for name in 'abcd':verifier.handle_variable_command([name])
 verifier.handle_assume_command(['a','strongly_dominates','c']);verifier.handle_assume_command(['b','strongly_dominates','d'])
 for i,(a,b)in enumerate(net['gates']):verifier.handle_two_sum_command(['abcd'[a],'abcd'[b]],i+1)
 t=time.monotonic();base=verifier.solver.check();elapsed=time.monotonic()-t
 out={'network':net['id'],'base_status':str(base),'base_seconds':elapsed,'precision':53,'timeout_ms_per_query':10000,'property':'output a strongly_dominates b','gate_semantics':'full TwoSum, including source fast-labelled gates'}
 if base==z3.sat:
  a=verifier.variables['a'][-1];b=verifier.variables['b'][-1];verifier.solver.add(z3.Not(a.strongly_dominates(b)));t=time.monotonic();status=verifier.solver.check();out.update(negative_property_status=str(status),seconds=time.monotonic()-t,reason_unknown=verifier.solver.reason_unknown()if status==z3.unknown else None)
  if status==z3.sat:out['abstract_model']=str(verifier.solver.model())
 else:out.update(negative_property_status='not_queried',reason_unknown=verifier.solver.reason_unknown()if base==z3.unknown else 'Inconsistent base: do not claim proof')
 results.append(out);(R/'abstract-results.partial.json').write_text(json.dumps(results,indent=2)+'\n');print(net['id'],out['base_status'],out['negative_property_status'],flush=True)
(R/'abstract-results.json').write_text(json.dumps(results,indent=2)+'\n')
