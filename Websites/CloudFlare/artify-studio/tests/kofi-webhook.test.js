import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import catalog from '../src/data/kofi-products.json' with { type: 'json' };
import { indexProducts, receiveOrder } from '../src/utils/kofi-webhook.js';

const products = indexProducts(catalog);

function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const env = {
    KOFI_MODE: 'test', GA4_API_SECRET: 'test-only', KOFI_VERIFICATION_TOKEN: 'fixture',
    KOFI_DB: {
      prepare(sql) {
        const statement = db.prepare(sql);
        const bind = (...args) => ({
          run: async () => ({ meta: statement.run(...args) }),
          first: async () => statement.get(...args),
        });
        return { bind, ...bind() };
      },
    },
  };
  const send = async (changes = {}) => {
    const data = JSON.stringify({
      type: 'Shop Order', verification_token: 'fixture', amount: '9.78', currency: 'USD',
      message_id: 'sample-1', kofi_transaction_id: 'tx-1',
      email: 'private@example.org', message: 'private', from_name: 'private',
      shop_items: [{ direct_link_code: '406b0d1ace', quantity: 1 }], ...changes,
    });
    const request = new Request('https://example.org/api/kofi-webhook', {
      method: 'POST', body: new URLSearchParams({ data }),
    });
    return (await receiveOrder({ request, env }, products)).status;
  };
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json({ validationMessages: [] })).mock;
  return { send, mock, env };
}

test('rejects invalid tokens, malformed payments and missing configuration', async t => {
  const { send, mock, env } = setup(t);
  assert.equal(await send({ verification_token: 'wrong' }), 403);
  assert.equal(await send({ amount: '-1' }), 400);
  assert.equal(await send({ shop_items: [] }), 400);
  assert.equal(await send({ type: 'Tip' }), 200);
  assert.equal(await send({ amount: '0.00' }), 200);
  delete env.GA4_API_SECRET;
  assert.equal(await send(), 503);
  assert.equal(mock.callCount(), 0);
});

test('debug only, no buyer data, one request per transaction', async t => {
  const { send, mock } = setup(t);
  assert.equal(await send(), 200);
  assert.equal(await send({ message_id: 'other' }), 200);
  assert.equal(mock.callCount(), 1);
  const [url, options] = mock.calls[0].arguments;
  assert.equal(new URL(url).pathname, '/debug/mp/collect');
  assert.doesNotMatch(options.body, /private|fixture|test-only/);
  const [event] = JSON.parse(options.body).events;
  assert.equal(event.name, 'purchase');
  assert.equal(event.params.product_slug, 'groovy-retro-christmas');
  assert.equal(event.params.items[0].price, 9.78);
});

test('the journal maps to one purchase item across all placements', async t => {
  const { send, mock } = setup(t);
  const shop_items = [{ direct_link_code: '2340685f8f', quantity: 1 }];
  assert.equal(await send({ amount: '0.00', shop_items }), 200);
  assert.equal(mock.callCount(), 0);
  assert.equal(await send({ amount: '2.99', shop_items }), 200);
  const { params } = JSON.parse(mock.calls[0].arguments[1].body).events[0];
  assert.equal(params.product_slug, 'magical-year-2027');
  assert.equal(params.items[0].item_id, '2340685f8f');
  assert.equal(params.items[0].price, 2.99);
});

test('paid holiday offer maps to its own catalog slug and purchase item', async t => {
  const { send, mock } = setup(t);
  assert.equal(await send({
    amount: '9.99', shop_items: [{ direct_link_code: '8c17e98e60', quantity: 1 }],
  }), 200);
  const { params } = JSON.parse(mock.calls[0].arguments[1].body).events[0];
  assert.equal(params.product_slug, 'capcut-pro-holiday');
  assert.equal(params.items[0].item_id, '8c17e98e60');
  assert.equal(params.items[0].price, 9.99);
});

test('retry after validation failure and separate live delivery', async t => {
  const { send, mock, env } = setup(t);
  mock.mockImplementationOnce(async () => Response.json({ validationMessages: [{}] }));
  assert.equal(await send(), 503);
  assert.equal(await send(), 200);
  env.KOFI_MODE = 'live';
  mock.mockImplementationOnce(async () => new Response(null, { status: 204 }));
  assert.equal(await send(), 200);
  assert.equal(new URL(mock.calls[2].arguments[0]).pathname, '/mp/collect');
});

test('concurrent retries do not duplicate revenue', async t => {
  const { send, mock } = setup(t);
  const results = await Promise.all([send(), send()]);
  assert.ok(results.includes(200));
  assert.equal(mock.callCount(), 1);
});

test('Workers-compatible fetch, no redirect and retry on temporary network failure', async t => {
  const { send, mock } = setup(t);
  mock.mockImplementationOnce(async () => { throw new TypeError('network'); });
  assert.equal(await send(), 503);
  assert.equal(mock.calls[0].arguments[1].redirect, 'manual');
  assert.equal(await send(), 200);
});
