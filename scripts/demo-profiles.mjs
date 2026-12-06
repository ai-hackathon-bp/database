#!/usr/bin/env node
/** Reproduce labelled synthetic Anna/Coca-Cola and Bence/Pepsi histories through the real API. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createHash, randomBytes} from 'node:crypto';
import {hostname} from 'node:os';

const repo = fileURLToPath(new URL('../', import.meta.url));
const fixtures = path.join(repo, 'docs/fixtures/personalized-demo');
export const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export function normalizeUrl(value) {
  const u = new URL(value);
  if (u.username || u.password || u.search || u.hash || !['', '/'].includes(u.pathname)) throw Error('Use an application origin without credentials, path, query or fragment.');
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname))) throw Error('Use HTTPS except for localhost.');
  return u.origin;
}
export function productMatches(product, wanted) {
  if (product.synthetic || !product.currentOffer || !(Number(product.currentOffer.amount) > 0) || product.categoryId !== wanted.categoryId) return false;
  if (normalize(product.brand) !== normalize(wanted.brand)) return false;
  const litres = p => p.packageUnit === 'L' ? Number(p.packageAmount) : p.packageUnit === 'ML' ? Number(p.packageAmount) / 1000 : NaN;
  if (Math.abs(litres(product) - litres(wanted)) > .00001 || !Number.isFinite(litres(product))) return false;
  const name = normalize(product.name);
  const zero = /\b(zero|max|light|cukormentes)\b/.test(name);
  if (zero !== (wanted.variant === 'zero')) return false;
  if (/\b(cherry|vanilla|lime|lemon|mango|cseresznye|vanilia|citrom)\b/.test(name)) return false;
  return true;
}
export class ApiError extends Error {
  constructor(status, route) { super(`API ${route}: HTTP ${status}. Check the running app/provider; saved progress can be resumed.`); this.status = status; }
}
export class Client {
  constructor(origin) { this.origin = origin; this.cookies = new Map(); }
  async request(route, method = 'GET', body) {
    const headers = {Accept: 'application/json'};
    if (method !== 'GET') headers['X-CSRF-TOKEN'] = (await this.request('/auth/csrf')).token;
    if (this.cookies.size) headers.Cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ');
    let data = body;
    if (body !== undefined && !(body instanceof FormData)) { headers['Content-Type'] = 'application/json'; data = JSON.stringify(body); }
    let response;
    try { response = await fetch(this.origin + '/api/v1' + route, {method, headers, body: data, redirect: 'manual', signal: AbortSignal.timeout(200000)}); }
    catch { throw Error(`Request failed for ${route}; check connectivity. Rerun to resume saved progress.`); }
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(';', 1)[0], i = pair.indexOf('=');
      if (i > 0) { const key = pair.slice(0, i); if (/max-age=0(?:;|$)/i.test(cookie)) this.cookies.delete(key); else this.cookies.set(key, pair.slice(i + 1)); }
    }
    if (!response.ok) throw new ApiError(response.status, route); // Never log response bodies or credentials.
    return response.status === 204 ? null : response.json();
  }
}
async function privateWrite(file, value) {
  const temp = file + '.tmp';
  await fs.writeFile(temp, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n', {mode: 0o600});
  await fs.rename(temp, file);
}
export async function locked(dir, fn) {
  await fs.mkdir(dir, {recursive: true, mode: 0o700});
  const file = path.join(dir, 'setup.lock');
  let handle;
  try { handle = await fs.open(file, 'wx', 0o600); }
  catch (error) {
    if (error.code !== 'EEXIST') throw error;
    let lock; try { lock = JSON.parse(await fs.readFile(file, 'utf8')); } catch { throw Error('Setup lock exists; check that no other setup is running before removing setup.lock.'); }
    let alive = true;
    if (lock.host === hostname() && Number.isInteger(lock.pid)) { try { process.kill(lock.pid, 0); } catch (e) { if (e.code === 'ESRCH') alive = false; } }
    if (alive) throw Error('Another setup holds setup.lock. Wait for it to finish.');
    throw Error('An interrupted setup left setup.lock. Verify that no setup is running, remove only that lock file, then rerun. Private state must be preserved.');
  }
  await handle.writeFile(JSON.stringify({pid: process.pid, host: hostname()}));
  await handle.close();
  try { return await fn(); } finally { await fs.unlink(file); }
}
export async function findProduct(client, wanted, search) {
  for (let page = 0; page < 100; page++) {
    const rows = await client.request(`/products/search?q=${encodeURIComponent(search)}&page=${page}`);
    for (const product of rows.filter(p => productMatches(p, wanted))) {
      if (normalize(product.name) === normalize(wanted.name) || (wanted.barcode && product.barcode === wanted.barcode)) return product;
    }
    if (rows.length < 50) break;
  }
  throw Error(`No currently priced ${wanted.brand} ${wanted.variant} ${wanted.packageAmount} ${wanted.packageUnit} product found. Refresh the live catalog, then rerun. No product ID is copied from another machine.`);
}
async function login(client, entry, save) {
  try { await client.request('/auth/login', 'POST', {email: entry.email, password: entry.password}); }
  catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || entry.registered) throw error;
    await client.request('/auth/register', 'POST', {email: entry.email, password: entry.password, displayName: entry.displayName});
  }
  const me = await client.request('/auth/me');
  if (me.email !== entry.email) throw Error('Unexpected account identity; setup stopped.');
  entry.registered = true; entry.userId = me.id; await save();
}
async function receipt(client, entry, spec, save) {
  let progress = entry.receipts[spec.key];
  if (!progress) { progress = entry.receipts[spec.key] = {}; await save(); }
  let current;
  if (progress.id) current = await client.request(`/receipts/${progress.id}`);
  else {
    const form = new FormData();
    form.set('file', new Blob([await fs.readFile(path.join(fixtures, spec.image))], {type: 'image/png'}), spec.image);
    current = await client.request('/receipts/scan', 'POST', form);
    progress.id = current.id; await save(); // Persist before editing/confirming. Image hash also deduplicates retries.
  }
  if (current.mocked || !/^(openrouter\/|ollama\/)/.test(current.provider ?? '')) throw Error('A receipt did not use a live image provider; no hidden mock fallback is allowed.');
  if (current.status !== 'CONFIRMED') {
    if (!progress.reviewed) {
      current = await client.request(`/receipts/${current.id}`, 'PATCH', {
        version: current.version, storeName: `SYNTHETIC DEMO — ${entry.name}`, storeId: null,
        purchasedAt: spec.purchasedAt, total: spec.total,
        items: [{rawDescription: entry.product.name, productId: entry.product.id, quantity: spec.quantity,
          unitPrice: spec.total / spec.quantity, lineTotal: spec.total, barcode: null, sessionItemId: null, matchStatus: 'UNPLANNED_PURCHASE'}]
      });
      progress.reviewed = true; await save();
    }
    if (spec.confirm) current = await client.request(`/receipts/${current.id}/confirm`, 'POST', {confirmed: true, version: current.version});
  }
  progress.status = current.status; progress.provider = current.provider; await save();
  return current;
}
async function waitLearning(client, seconds) {
  const deadline = Date.now() + seconds * 1000;
  let previous;
  while (Date.now() < deadline) {
    const profile = await client.request('/profile');
    if (profile.learning.status !== previous) { console.log('  Learning: ' + profile.learning.status); previous = profile.learning.status; }
    if (profile.learning.status === 'COMPLETE' && profile.semantic) return profile;
    if (profile.learning.status === 'FAILED') throw Error('Semantic learning failed. Fix the AI provider and retry learning in the app; the confirmed receipts are preserved.');
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  throw Error('Learning is still pending. Receipts are saved; rerun once the model worker finishes.');
}
async function verifyMatch(client, entry, save) {
  let list;
  if (entry.listId) list = await client.request(`/shopping-lists/${entry.listId}`);
  else { list = await client.request('/shopping-lists', 'POST', {text: 'cola'}); entry.listId = list.id; await save(); }
  const personalised = item => ['CLOUD_AI_PERSONALIZED', 'LOCAL_AI_PERSONALIZED'].includes(item.matchType);
  if (!list.items.every(i => i.productId && personalised(i))) {
    await client.request(`/shopping-lists/${list.id}`, 'PATCH', {...list, items: list.items.map(i => ({...i, confirmed: true}))});
    list = await client.request(`/shopping-lists/${list.id}/resolve-products`, 'POST');
  }
  if (list.items.length !== 1 || list.items[0].productId !== entry.product.id || !personalised(list.items[0])) throw Error(`The actual AI result for ${entry.name} did not match the seeded product. Inspect the profile/list; no result was forced or replaced.`);
  return list.items[0];
}
async function run(options) {
  const scenario = JSON.parse(await fs.readFile(path.join(fixtures, 'profiles.json'), 'utf8'));
  const targetKey = createHash('sha256').update(options.url).digest('hex').slice(0, 12);
  const dir = path.join(repo, '.tools/demo-profiles', options.instance + '-' + targetKey);
  return locked(dir, async () => {
    const stateFile = path.join(dir, 'state.json');
    let state;
    try { state = JSON.parse(await fs.readFile(stateFile, 'utf8')); }
    catch (e) { if (e.code !== 'ENOENT') throw Error('Cannot read the private setup state. Restore its local backup; do not paste its contents into logs or chat.'); state = {schemaVersion: 1, scenario: scenario.id, url: options.url, personas: []}; }
    if (state.url !== options.url || state.scenario !== scenario.id) throw Error('This private state belongs to another target or scenario.');
    const save = () => privateWrite(stateFile, state);
    const config = await new Client(options.url).request('/auth/config');
    if (!['openrouter', 'ollama'].includes(config.aiProvider) || config.catalogMode !== 'live') throw Error('Start the live app with OpenRouter or Ollama and a populated live catalog first. Mock mode is not accepted.');
    const report = {checkedAt: new Date().toISOString(), synthetic: true, url: options.url, personas: []};
    for (const spec of scenario.personas) {
      console.log(`${spec.name}: preparing labelled ${spec.product.brand} demo profile`);
      let entry = state.personas.find(p => p.key === spec.key);
      if (!entry) {
        entry = {...Object.fromEntries(['key', 'name', 'displayName'].map(k => [k, spec[k]])), email: `demo.${spec.key}.${randomBytes(8).toString('hex')}@shoppingtwin.invalid`, password: randomBytes(24).toString('base64url'), receipts: {}};
        state.personas.push(entry); await save(); // Credentials exist privately before registration, allowing retry after a lost response.
      }
      const client = new Client(options.url); await login(client, entry, save);
      if (!entry.product) { entry.product = await findProduct(client, spec.product, spec.search); await save(); }
      for (const fixture of spec.receipts) { const r = await receipt(client, entry, fixture, save); console.log(`  ${fixture.key}: ${r.status}`); }
      const profile = await waitLearning(client, options.waitSeconds);
      const match = await verifyMatch(client, entry, save);
      const favorites = await client.request('/digital-twin/favorite-products');
      const favorite = favorites.find(p => p.id === entry.product.id);
      if (!favorite || favorite.purchaseCount < 3 || favorite.explicit) throw Error('Expected three confirmed receipt signals without a manually pinned product. Inspect the demo profile.');
      const pending = entry.receipts[spec.receipts.find(r => !r.confirm).key];
      report.personas.push({name: entry.name, product: entry.product.name, productId: entry.product.id, receiptCount: favorite.purchaseCount,
        receiptIds: spec.receipts.map(r => entry.receipts[r.key].id), matchType: match.matchType, provider: profile.semantic.provider,
        productUrl: `${options.url}/shopping/${entry.listId}/products`, profileUrl: `${options.url}/profile`,
        receiptUrl: `${options.url}/receipts/${pending.id}`, pendingStatus: pending.status});
      console.log(`  Verified: cola -> ${entry.product.name} (${match.matchType})`);
    }
    const access = ['PRIVATE LOCAL DEMO ACCESS — DO NOT COMMIT OR PROJECT', 'Synthetic histories. Real receipt/model processing. Use separate browser profiles for Anna/Bence.', ''];
    for (const p of state.personas) { const r = report.personas.find(r => r.name === p.name); access.push(`DEMO ${p.name}`, `Sign in: ${options.url}/account`, `Email: ${p.email}`, `Password: ${p.password}`, `Product proof: ${r.productUrl}`, `Profile: ${r.profileUrl}`, `Stage receipt: ${r.receiptUrl} (${r.pendingStatus})`, ''); }
    await privateWrite(path.join(dir, 'ACCESS.txt'), access.join('\n'));
    await privateWrite(path.join(dir, 'report.json'), report);
    console.log(`READY. Private sign-in details and links: ${path.join(dir, 'ACCESS.txt')}`);
    console.log('Rerunning reuses these accounts, receipts and lists. A stage receipt already confirmed stays confirmed.');
  });
}
export function parseArgs(args) {
  const options = {url: 'http://localhost:5173', instance: 'default', waitSeconds: 300};
  for (let i = 0; i < args.length; i++) {
    const key = args[i];
    if (key === '--help') return null;
    if (!['--url', '--instance', '--wait-seconds'].includes(key) || !args[i + 1] || args[i + 1].startsWith('--')) throw Error('Use --url ORIGIN, --instance NAME, --wait-seconds N or --help.');
    const value = args[++i];
    if (key === '--url') options.url = value;
    if (key === '--instance') options.instance = value;
    if (key === '--wait-seconds') options.waitSeconds = Number(value);
  }
  options.url = normalizeUrl(options.url);
  if (!/^[a-z0-9-]{1,40}$/.test(options.instance)) throw Error('Instance must contain 1–40 lowercase letters, digits or hyphens.');
  if (!Number.isInteger(options.waitSeconds) || options.waitSeconds < 1 || options.waitSeconds > 3600) throw Error('Wait must be 1–3600 seconds.');
  return options;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    if (Number(process.versions.node.split('.')[0]) < 22) throw Error('Node.js 22 or newer is required.');
    const options = parseArgs(process.argv.slice(2));
    if (options) await run(options);
    else console.log('node scripts/demo-profiles.mjs [--url http://localhost:5173] [--instance default] [--wait-seconds 300]\nCreates/resumes two synthetic demo accounts using real APIs and AI. No npm dependencies. Credentials stay in ignored .tools/demo-profiles/.');
  } catch (error) { console.error(error instanceof ApiError ? error.message : (error.message ?? 'Setup failed.')); process.exitCode = 1; }
}
