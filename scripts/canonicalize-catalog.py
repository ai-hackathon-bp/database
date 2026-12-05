#!/usr/bin/env python3
"""Preview conservative identity merges; --apply performs a bounded audited batch. Credentials stay in an ignored env file."""
import argparse
import http.cookiejar
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', default=os.environ.get('BASKETTWIN_URL', 'http://localhost:5173'))
    parser.add_argument('--env-file', type=Path)
    parser.add_argument('--apply', action='store_true')
    parser.add_argument('--limit', type=int, default=100)
    parser.add_argument('--metrics', action='store_true')
    args = parser.parse_args()
    if not 1 <= args.limit <= 1000:
        parser.error('--limit must be 1–1000')
    parsed = urllib.parse.urlsplit(args.url)
    if parsed.scheme != 'https' and not (parsed.scheme == 'http' and parsed.hostname in ('localhost', '127.0.0.1', '::1')):
        parser.error('Use HTTPS except for localhost')
    if parsed.username or parsed.password:
        parser.error('Do not put credentials in the URL')
    settings = {}
    if args.env_file:
        for line in args.env_file.read_text().splitlines():
            if line.strip() and not line.lstrip().startswith('#') and '=' in line:
                key, value = line.split('=', 1)
                settings[key.strip()] = value.strip().strip('"\'')
    settings.update(os.environ)
    if not settings.get('ADMIN_EMAIL') or not settings.get('ADMIN_PASSWORD'):
        parser.error('Provide ADMIN_EMAIL and ADMIN_PASSWORD through the environment or --env-file')
    client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    base = args.url.rstrip('/') + '/api/v1'
    token = ''

    def call(path, method='GET', body=None):
        data = None if body is None else json.dumps(body).encode()
        headers = {'Accept': 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token}
        with client.open(urllib.request.Request(base + path, data=data, method=method, headers=headers), timeout=600) as response:
            return json.load(response)

    try:
        token = call('/auth/csrf')['token']
        call('/auth/login', 'POST', {'email': settings['ADMIN_EMAIL'], 'password': settings['ADMIN_PASSWORD']})
        token = call('/auth/csrf')['token']
        result = call('/admin/catalog/metrics') if args.metrics else call('/admin/catalog/canonicalize?' + urllib.parse.urlencode({'dryRun': str(not args.apply).lower(), 'limit': args.limit}), 'POST')
        print(json.dumps(result, ensure_ascii=False, indent=2))
    except urllib.error.HTTPError as error:
        print(f'Catalog API returned HTTP {error.code}; inspect admin access and backend health.', file=sys.stderr)
        return 1
    except (OSError, ValueError) as error:
        print(f'Catalog request failed: {type(error).__name__}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
