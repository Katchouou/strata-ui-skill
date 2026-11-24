#!/usr/bin/env python3
"""Versioned decision records. Human approval provenance must be checked by the caller."""
import argparse
import copy
import fcntl
import json
import os
import tempfile
from datetime import datetime, timezone
from pathlib import Path

DEFAULT = Path(__file__).resolve().parents[1] / 'references/decisions.json'
FIELDS = ('id', 'scenario', 'conditions', 'evidence', 'gap', 'recommendation', 'rationale', 'alternatives', 'scope', 'regressions')

def read_json(path):
    return json.loads(Path(path).read_text())

def require(value, message):
    if not value:
        raise ValueError(message)

def validate_entry(entry):
    require(isinstance(entry, dict) and set(entry) == set(FIELDS), 'Decision entry must contain only the required decision fields')
    require(all(entry[k] for k in FIELDS if k != 'alternatives'), 'Decision evidence, scope and regression references are required')
    require(all(isinstance(entry[k], list) for k in ('conditions', 'evidence', 'alternatives', 'regressions')), 'Decision lists must be arrays')

def transition(store, action, entry=None, identifier=None, approval=None, reason=None, test_mode=False):
    result = copy.deepcopy(store)
    records = result['records']
    record = next((r for r in records if r['id'] == identifier), None)
    if action == 'propose':
        validate_entry(entry)
        require(not any(r['id'] == entry['id'] for r in records), 'Decision ID already exists; revise the existing record')
        require('status' not in entry and 'approval' not in entry, 'New entries must be proposals')
        record = dict(entry, status='PROPOSAL', version=1, history=[])
        records.append(record)
    else:
        require(record, 'Unknown decision')
        if action == 'revise':
            require(record['status'] in ('PROPOSAL', 'REJECTED', 'REVOKED') and reason, 'Revision needs a non-active decision and reason')
            validate_entry(entry)
            require(entry['id'] == identifier, 'Revision needs matching decision ID')
            require('status' not in entry and 'approval' not in entry, 'Revision cannot supply approval')
            record.update(entry)
            record.update(status='PROPOSAL')
            record.pop('approval', None)
            record.pop('reason', None)
        elif action == 'approve':
            require(record['status'] == 'PROPOSAL', 'Only proposals can be approved')
            require(isinstance(approval, dict) and approval.get('actor') == 'user', 'Explicit user approval is required')
            require(approval.get('source') and approval.get('quote') and approval.get('scope') == record['scope'], 'Approval needs source, quote and matching scope')
            require(test_mode or approval.get('source') != 'test_fixture', 'Simulated approval is limited to test stores')
            record.update(status='APPROVED', approval=approval)
        elif action == 'reject':
            require(record['status'] == 'PROPOSAL' and reason, 'Rejection needs a proposal and reason')
            record.update(status='REJECTED', reason=reason)
        elif action == 'revoke':
            require(record['status'] == 'APPROVED' and reason, 'Revocation needs an approved rule and reason')
            record.update(status='REVOKED', reason=reason)
        else:
            raise ValueError('Unknown transition')
        record['version'] += 1
    record['history'].append({'action': action, 'version': record['version'], 'at': datetime.now(timezone.utc).isoformat(), 'reason': reason, 'approval': approval})
    result['revision'] += 1
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['propose', 'revise', 'approve', 'reject', 'revoke', 'approved'])
    parser.add_argument('--store', type=Path, default=DEFAULT)
    parser.add_argument('--entry', type=Path)
    parser.add_argument('--id')
    parser.add_argument('--approval', type=Path)
    parser.add_argument('--reason')
    parser.add_argument('--test-mode', action='store_true')
    args = parser.parse_args()
    require(not (args.test_mode and args.store.resolve() == DEFAULT), 'Test mode cannot write the canonical knowledge base')
    if args.action == 'approved':
        data = read_json(args.store)
        print(json.dumps([r for r in data['records'] if r['status'] == 'APPROVED'], ensure_ascii=False, indent=2))
        return
    args.store.parent.mkdir(parents=True, exist_ok=True)
    with open(str(args.store) + '.guard', 'a') as guard:
        fcntl.flock(guard, fcntl.LOCK_EX)
        current = read_json(args.store) if args.store.exists() else {'schemaVersion': 1, 'revision': 0, 'records': []}
        updated = transition(current, args.action, read_json(args.entry) if args.entry else None, args.id, read_json(args.approval) if args.approval else None, args.reason, args.test_mode)
        temp_path = None
        try:
            with tempfile.NamedTemporaryFile(mode='w', dir=args.store.parent, prefix='.decisions-', delete=False) as tmp:
                temp_path = Path(tmp.name)
                json.dump(updated, tmp, ensure_ascii=False, indent=2)
                tmp.write('\n')
                tmp.flush()
                os.fsync(tmp.fileno())
            os.replace(temp_path, args.store)
        finally:
            if temp_path and temp_path.exists():
                temp_path.unlink()
        print(json.dumps({'revision': updated['revision'], 'action': args.action}))

if __name__ == '__main__':
    main()
