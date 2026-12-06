import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {Client, findProduct, locked, normalizeUrl, parseArgs, productMatches} from './demo-profiles.mjs';

const wanted = {name: 'Pepsi Cola Zero 1,5 l', brand: 'Pepsi', categoryId: 'cola', packageAmount: 1.5, packageUnit: 'L', variant: 'zero'};
const product = {...wanted, synthetic: false, currentOffer: {amount: 699}};
test('broad cola search must not substitute Coca-Cola for the Pepsi persona', () => {
  assert.equal(productMatches(product, wanted), true);
  assert.equal(productMatches({...product, brand: 'Coca-Cola', name: 'Coca-Cola Zero 1,5 l'}, wanted), false);
  assert.equal(productMatches({...product, name: 'Pepsi Cola 1,5 l'}, wanted), false);
  assert.equal(productMatches({...product, name: 'Pepsi Cola Zero Cherry 1,5 l'}, wanted), false);
  assert.equal(productMatches({...product, packageAmount: .33}, wanted), false);
  assert.equal(productMatches({...product, packageAmount: 1500, packageUnit: 'ML'}, wanted), true);
  assert.equal(productMatches({...product, packageUnit: 'PIECE'}, wanted), false);
  assert.equal(productMatches({...product, synthetic: true}, wanted), false);
  assert.equal(productMatches({...product, currentOffer: null}, wanted), false);
  assert.equal(productMatches({...product, currentOffer: {amount: 0}}, wanted), false);
});
test('URL and instance validation reject unsafe credential targets and path escapes', () => {
  assert.equal(normalizeUrl('http://localhost:5173/'), 'http://localhost:5173');
  assert.equal(normalizeUrl('https://demo.example.test'), 'https://demo.example.test');
  for (const url of ['http://example.test', 'https://user:pass@example.test', 'https://example.test/path', 'https://example.test?token=x', 'file:///tmp/app']) assert.throws(() => normalizeUrl(url));
  assert.throws(() => parseArgs(['--instance', '../outside']));
  assert.throws(() => parseArgs(['--wait-seconds', 'NaN']));
  assert.throws(() => parseArgs(['--url']));
});
test('catalog identity uses the target machine ID and fails instead of inventing a different SKU', async () => {
  const foreignCatalog = {request: async () => [{...product, id: 12, brand: 'Coca-Cola'}, {...product, id: 987654}]};
  assert.equal((await findProduct(foreignCatalog, wanted, 'Pepsi')).id, 987654);
  await assert.rejects(findProduct({request: async () => [{...product, id: 100, name: 'Pepsi Cola Zero Limited Edition 1,5 l'}]}, wanted, 'Pepsi'), /No currently priced/);
});
test('concurrent setup cannot create a second set of accounts; lock is released after failure', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'shopping-twin-lock-'));
  try {
    await assert.rejects(locked(dir, async () => { await assert.rejects(locked(dir, async () => {}), /Another setup/); throw Error('interrupted'); }), /interrupted/);
    await locked(dir, async () => {});
    await assert.rejects(fs.access(path.join(dir, 'setup.lock')));
  } finally { await fs.rmdir(dir); }
});
test('session cookies survive CSRF exchange; auth redirects and body secrets are not followed or logged', async () => {
  let destinationCalls = 0;
  const server = http.createServer((req, res) => {
    if (req.url === '/api/v1/auth/csrf') { res.setHeader('Set-Cookie', 'SESSION=local-test; Path=/; HttpOnly'); res.end(JSON.stringify({token: 'test-csrf'})); return; }
    if (req.url === '/api/v1/auth/login') {
      assert.equal(req.headers.cookie, 'SESSION=local-test'); assert.equal(req.headers['x-csrf-token'], 'test-csrf');
      res.writeHead(302, {Location: '/redirect-target'}); res.end('secret-password-in-error-body'); return;
    }
    destinationCalls++; res.end('{}');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const client = new Client(`http://127.0.0.1:${server.address().port}`);
    await assert.rejects(client.request('/auth/login', 'POST', {password: 'private-test'}), error => error.message.includes('HTTP 302') && !error.message.includes('secret-password'));
    assert.equal(destinationCalls, 0);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
