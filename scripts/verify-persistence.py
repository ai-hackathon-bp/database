#!/usr/bin/env python3
"""Exercise the durable feedback loop across two separate backend processes."""
import http.cookiejar
import json
import os
import secrets
import sys
import tempfile
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

BASE = os.environ.get('BASKETTWIN_API', 'http://localhost:8080/api/v1')
STATE = Path(tempfile.gettempdir()) / 'baskettwin-persistence-check.json'
jar = http.cookiejar.CookieJar()
client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
token = ''

def call(path, method='GET', body=None, multipart=False):
    global token
    headers = {}
    if method != 'GET':
        if not token:
            token = call('/auth/csrf')['token']
        headers['X-CSRF-TOKEN'] = token
    if multipart:
        data = b'--basket-test--\r\n'
        headers['Content-Type'] = 'multipart/form-data; boundary=basket-test'
    elif body is not None:
        data = json.dumps(body).encode()
        headers['Content-Type'] = 'application/json'
    else:
        data = None
    request = urllib.request.Request(BASE + path, data=data, method=method, headers=headers)
    with client.open(request, timeout=30) as response:
        return json.load(response)

def purchase(product, label):
    receipt = call('/receipts/scan', 'POST', multipart=True)
    data = {'version': receipt['version'], 'storeName': 'Persistence test · synthetic',
            'storeId': 2, 'purchasedAt': datetime.now(timezone.utc).isoformat(), 'total': 599,
            'items': [{'rawDescription': label, 'productId': product, 'quantity': 1,
                       'unitPrice': 599, 'lineTotal': 599, 'barcode': None,
                       'sessionItemId': None, 'matchStatus': 'UNPLANNED_PURCHASE'}]}
    call(f"/receipts/{receipt['id']}", 'PATCH', data)
    call(f"/receipts/{receipt['id']}/confirm", 'POST', {'confirmed': True})
    return receipt['id']

def resolve():
    listing = call('/shopping-lists', 'POST', {'text': '2 cola\n1 L milk\n10 eggs\nBread'})
    for item in listing['items']:
        item['confirmed'] = True
    call(f"/shopping-lists/{listing['id']}", 'PATCH', listing)
    return call(f"/shopping-lists/{listing['id']}/resolve-products", 'POST')

mode = sys.argv[1] if len(sys.argv) > 1 else ''
if mode == 'prepare':
    if STATE.exists():
        raise SystemExit('A previous check is pending. Run verify before starting another.')
    identity = {'email': 'persistence-' + secrets.token_hex(8) + '@example.invalid',
                'password': secrets.token_urlsafe(24), 'displayName': 'Persistence check'}
    user = call('/auth/register', 'POST', identity)
    token = call('/auth/csrf')['token']
    purchase(1, 'Synthetic Coca-Cola purchase 1')
    purchase(1, 'Synthetic Coca-Cola purchase 2')
    assert resolve()['items'][0]['productId'] == 1, 'Initial Coca-Cola preference missing'
    for number in range(3):
        purchase(2, 'Synthetic Pepsi Max purchase ' + str(number + 1))
    assert resolve()['items'][0]['productId'] == 2, 'Learning did not change recommendation'
    with os.fdopen(os.open(STATE, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600), 'w') as stream:
        json.dump({'credentials': identity, 'userId': user['id']}, stream)
    print('Prepared: two Coca-Cola and three Pepsi receipts; next cola resolves to Pepsi. Restart the backend, then run verify.')
elif mode == 'verify':
    state = json.loads(STATE.read_text())
    call('/auth/login', 'POST', state['credentials'])
    token = call('/auth/csrf')['token']
    twin = call('/digital-twin')
    pepsi = [p for p in twin['preferences'] if p['productId'] == 2 and p['source'] == 'INFERRED']
    assert pepsi and pepsi[0]['observationCount'] == 3, 'Persisted Pepsi evidence missing'
    assert resolve()['items'][0]['productId'] == 2, 'Preference did not survive restart'
    assert twin['summary']['receiptCount'] == 5, 'Receipt history did not survive restart'
    call('/users/me', 'DELETE')
    STATE.unlink()
    print('PASS: five receipts and Pepsi preference survived backend restart. Test account and temporary credentials removed.')
else:
    raise SystemExit('Usage: python3 scripts/verify-persistence.py prepare|verify')
