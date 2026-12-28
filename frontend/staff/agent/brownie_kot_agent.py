#!/usr/bin/env python3
"""Brownie Bakers KOT Print Agent (Windows branch laptop).
Polls browniebakers.in, prints 80mm KOT silently, acks printed/failed.
Config: config.json next to this file {branch, token, printer, poll_seconds}
"""
import json, os, sys, time, urllib.request, urllib.error
BASE = os.path.dirname(os.path.abspath(__file__))
CONFIG = os.path.join(BASE, 'config.json')
DONE = os.path.join(BASE, 'printed_jobs.json')
API = 'https://browniebakers.in/staff-dashboard.php'
def load_json(path, default):
    try:
        with open(path, encoding='utf-8') as f: return json.load(f)
    except Exception: return default
def save_json(path, data):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(data, f)
    os.replace(tmp, path)
def api(action, cfg, extra=None):
    body = {'action': action, 'branch': cfg['branch'], 'token': cfg['token'], 'printer': cfg.get('printer','')}
    if extra: body.update(extra)
    req = urllib.request.Request(API, data=json.dumps(body).encode(), headers={'Content-Type':'application/json'})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode())
def kot_text(job):
    o = job.get('order') or {}
    lines = []
    lines.append('      BROWNIE BAKERS')
    lines.append('   KITCHEN ORDER TICKET')
    lines.append('      WEBSITE ORDER')
    if job.get('duplicate'): lines.append('   *** DUPLICATE KOT ***')
    lines.append('-'*42)
    lines.append('KOT No: ' + str(job.get('job_id','')))
    lines.append('Order: ' + str(o.get('id','')))
    lines.append('Date/Time: ' + str(job.get('created_at','')))
    lines.append('Branch: ' + str(o.get('branch','')))
    lines.append('-'*42)
    lines.append('PARTY NAME')
    lines.append(str(o.get('party','')).upper())
    if o.get('phone'): lines.append('Mobile: ' + str(o['phone']))
    lines.append('DELIVERY TIME')
    lines.append(str(o.get('scheduled') or '-'))
    lines.append('-'*42)
    lines.append('QTY  ITEM')
    total = 0
    for it in o.get('items') or []:
        qty = int(it.get('qty') or 1); total += qty
        extra = ' '.join(x for x in [str(it.get('weight') or ''), str(it.get('flavour') or '')] if x)
        lines.append(f"{qty:<5}{it.get('name','Item')} {extra}".strip())
        if it.get('message'): lines.append('     Msg: ' + str(it['message']))
    lines.append('-'*42)
    if o.get('cake_message'): lines.append('Cake Message: ' + str(o['cake_message']))
    if o.get('instructions'): lines.append('NOTE: ' + str(o['instructions']).upper())
    lines.append('Total Qty: ' + str(total))
    lines.append('Received By: ' + str(o.get('received_by') or '____________'))
    lines.append('Prepared By: ____________')
    lines.append('-'*42)
    lines.append('         Thank you')
    lines.append('')
    return '\n'.join(lines)
def print_raw(text, printer_name):
    try:
        import win32print
    except ImportError:
        raise RuntimeError('pywin32 not installed. Run INSTALL.bat first.')
    printer = printer_name or win32print.GetDefaultPrinter()
    data = b'\x1b@' + text.encode('cp437', 'replace') + b'\n\n\n\x1dV\x00'
    h = win32print.OpenPrinter(printer)
    try:
        win32print.StartDocPrinter(h, 1, ('Brownie KOT', None, 'RAW'))
        win32print.StartPagePrinter(h)
        win32print.WritePrinter(h, data)
        win32print.EndPagePrinter(h)
        win32print.EndDocPrinter(h)
    finally:
        win32print.ClosePrinter(h)
    return printer
def main():
    cfg = load_json(CONFIG, {})
    if not cfg.get('branch') or not cfg.get('token'):
        print('Setup first: copy config.example.json to config.json and fill branch (BODI/CBM/CMR), token (from Printer Settings), printer name (blank = default).')
        input('Press Enter to close...'); return 1
    done = set(load_json(DONE, []))
    print(f"Brownie KOT Agent running | Branch {cfg['branch']} | Printer {cfg.get('printer') or 'DEFAULT'} | Poll {cfg.get('poll_seconds',5)}s")
    print('Keep this window open. New KOT will print automatically.')
    while True:
        try:
            res = api('agent_poll', cfg)
            for job in res.get('jobs') or []:
                jid = job.get('job_id')
                if jid in done:
                    api('agent_ack', cfg, {'job_id': jid, 'result': 'printed'}); continue
                try:
                    printer = print_raw(kot_text(job), cfg.get('printer',''))
                    done.add(jid); save_json(DONE, sorted(done)[-500:])
                    api('agent_ack', cfg, {'job_id': jid, 'result': 'printed'})
                    print(time.strftime('%H:%M:%S'), 'PRINTED', jid, 'on', printer)
                except Exception as e:
                    print(time.strftime('%H:%M:%S'), 'PRINT FAILED', jid, e, '- will retry')
                    try: api('agent_ack', cfg, {'job_id': jid, 'result': 'failed', 'error': str(e)[:180]})
                    except Exception: pass
        except Exception as e:
            print(time.strftime('%H:%M:%S'), 'Offline / poll error:', e, '- retrying')
        time.sleep(int(cfg.get('poll_seconds', 5)))
if __name__ == '__main__':
    sys.exit(main())
