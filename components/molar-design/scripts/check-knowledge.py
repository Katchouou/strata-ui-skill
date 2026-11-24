#!/usr/bin/env python3
"""Run knowledge-base transition checks without touching the canonical store."""
import importlib.util
from pathlib import Path

spec=importlib.util.spec_from_file_location('decision_store',Path(__file__).with_name('decision-store.py'))
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
entry=dict(id='test-rule',scenario='测试场景',conditions=['only-test'],evidence=['test-source'],gap='示例缺口',recommendation='模拟方案',rationale='模拟理由',alternatives=[],scope='test-only',regressions=['K01'])
store={'schemaVersion':1,'revision':0,'records':[]}
store=m.transition(store,'propose',entry=entry)
assert not [r for r in store['records'] if r['status']=='APPROVED']
try:m.transition(store,'approve',identifier='test-rule')
except ValueError:pass
else:raise AssertionError('Approval without evidence accepted')
approval={'actor':'user','source':'test_fixture','quote':'仅模拟批准','scope':'test-only'}
try:m.transition(store,'approve',identifier='test-rule',approval=approval)
except ValueError:pass
else:raise AssertionError('Simulated approval accepted outside test mode')
store=m.transition(store,'approve',identifier='test-rule',approval=approval,test_mode=True)
assert store['records'][0]['status']=='APPROVED'
store=m.transition(store,'revoke',identifier='test-rule',reason='模拟回滚')
assert store['records'][0]['status']=='REVOKED' and len(store['records'][0]['history'])==3
entry['id']='test-reject'
store=m.transition(store,'propose',entry=entry)
store=m.transition(store,'reject',identifier='test-reject',reason='该场景不适合')
assert store['records'][1]['status']=='REJECTED' and store['records'][1]['reason']
try:m.transition(store,'propose',entry=entry)
except ValueError:pass
else:raise AssertionError('Duplicate ID accepted')
entry['rationale']='针对拒绝原因修订'
store=m.transition(store,'revise',entry=entry,identifier='test-reject',reason='修订方案')
assert store['records'][1]['status']=='PROPOSAL' and len(store['records'][1]['history'])==3
for invalid in [dict(entry, history=[]), dict(entry, version=99), dict(entry, evidence=[]), dict(entry, regressions='K01')]:
    try:m.transition(store,'revise',entry=invalid,identifier='test-reject',reason='invalid revision')
    except ValueError:pass
    else:raise AssertionError('Invalid revision or history override accepted')
print('PASS K01 proposal isolation, approval evidence, simulated approval guard, approve/revoke history, rejection reason, duplicate ID')
