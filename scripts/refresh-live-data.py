#!/usr/bin/env python3
"""Authenticated manual/cron refresh. Uses the same resumable full-catalog jobs as the developer page."""
import argparse
import http.cookiejar
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url', default=os.environ.get('BASKETTWIN_URL', 'http://localhost:5173'))
parser.add_argument('--env-file', type=Path)
parser.add_argument('--source', default='all')
parser.add_argument('--sample', action='store_true')
parser.add_argument('--status', action='store_true')
parser.add_argument('--wait', action='store_true')
parser.add_argument('--timeout', type=int, default=86400)
args = parser.parse_args()
settings = {}
if args.env_file:
    for line in args.env_file.read_text().splitlines():
        if line.strip() and not line.lstrip().startswith('#') and '=' in line:
            key, value = line.split('=', 1)
            settings[key.strip()] = value.strip().strip('\"\'')
settings.update(os.environ)
email = settings.get('BASKETTWIN_ADMIN_EMAIL') or settings.get('ADMIN_EMAIL')
password = settings.get('BASKETTWIN_ADMIN_PASSWORD') or settings.get('ADMIN_PASSWORD')
if not email or not password:
    parser.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in the environment or an ignored --env-file')
parsed = urllib.parse.urlsplit(args.url)
if parsed.scheme != 'https' and not (parsed.scheme == 'http' and parsed.hostname in ('localhost','127.0.0.1','::1')):
    parser.error('Use HTTPS except for the local development host')
if parsed.username or parsed.password:
    parser.error('Do not put credentials in the URL')
base = args.url.rstrip('/') + '/api/v1'
client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
token = ''

def call(path, method='GET', body=None):
    headers = {'Accept': 'application/json'}
    if method != 'GET':
        headers['X-CSRF-TOKEN'] = token
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        headers['Content-Type'] = 'application/json'
    request = urllib.request.Request(base + path, data=data, method=method, headers=headers)
    with client.open(request, timeout=30) as response:
        return json.load(response)

try:
    token = call('/auth/csrf')['token']
    call('/auth/login', 'POST', {'email': email, 'password': password})
    token = call('/auth/csrf')['token']
    if args.status:
        print(json.dumps(call('/admin/dev/state'), ensure_ascii=False, indent=2))
        sys.exit(0)
    query = urllib.parse.urlencode({'source': args.source, 'sample': str(args.sample).lower()})
    job = call('/admin/dev/refresh?' + query, 'POST')
    print(f"Job {job['id']} started for {args.source}", flush=True)
    if args.wait:
        deadline = time.monotonic() + args.timeout
        while time.monotonic() < deadline:
            state = call('/admin/dev/state')
            job = next((item for item in state['jobs'] if item['id'] == job['id']), None)
            if job is None:
                raise RuntimeError('Job no longer in recent history; inspect the developer page')
            if job['status'] not in ('QUEUED', 'RUNNING'):
                print(json.dumps(job, ensure_ascii=False, indent=2))
                sys.exit(0 if job['status'] == 'SUCCESS' else 2)
            time.sleep(5)
        raise RuntimeError('Client wait timed out; the backend job continues. Check --status.')
except urllib.error.HTTPError as error:
    # Never print the request or credentials.
    print(f'Refresh API returned HTTP {error.code}. Check administrator access, CSRF, developer-tools configuration and active jobs.', file=sys.stderr)
    sys.exit(1)
except (OSError, ValueError, RuntimeError) as error:
    print(str(error), file=sys.stderr)
    sys.exit(1)
