export const indexProducts = catalog => new Map(Object.values(catalog).flat().map(p => [
  new URL(p.canonical).pathname.split('/').filter(Boolean).at(-1), p
]));
const reply = status => new Response(null, { status });

function purchase(order, products) {
  const id = order.kofi_transaction_id || order.message_id;
  if (typeof id !== 'string' || !/^[\w-]{1,80}$/.test(id) ||
      !/^\d{1,10}(\.\d{1,4})?$/.test(String(order.amount)) ||
      !/^[A-Z]{3}$/.test(order.currency) || !Array.isArray(order.shop_items) ||
      !order.shop_items.length || order.shop_items.length > 200) return null;

  const items = [];
  for (const line of order.shop_items) {
    const code = line?.direct_link_code;
    const quantity = Number(line?.quantity ?? 1);
    if (typeof code !== 'string' || !/^[\w-]{1,80}$/.test(code) ||
        !Number.isSafeInteger(quantity) || quantity <= 0) return null;
    const product = products.get(code);
    items.push({ item_id: code, item_name: product?.title ?? code, quantity });
  }
  const value = Number(order.amount);
  const params = { transaction_id: 'kofi-' + id, currency: order.currency, value, items };
  // Ko-fi supplies a payment total. Never assign that total to each line.
  if (items.length === 1) {
    const product = products.get(items[0].item_id);
    if (product) params.product_slug = product.slug;
    items[0].price = value / items[0].quantity;
  }
  return params;
}

export async function receiveOrder({ request, env }, products) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  if (!env.KOFI_VERIFICATION_TOKEN) return reply(503);
  if (!/^application\/x-www-form-urlencoded(?:;|$)/i.test(request.headers.get('content-type'))) return reply(415);
  if (Number(request.headers.get('content-length')) > 131072) return reply(413);
  let order;
  try {
    let size = 0;
    const decoder = new TextDecoder();
    let body = '';
    for await (const chunk of request.body) {
      size += chunk.length;
      if (size > 131072) return reply(413);
      body += decoder.decode(chunk, { stream: true });
    }
    order = JSON.parse(new URLSearchParams(body + decoder.decode()).get('data'));
  } catch { return reply(400); }
  if (order?.verification_token !== env.KOFI_VERIFICATION_TOKEN) return reply(403);
  if (order.type !== 'Shop Order') return reply(200);
  if (order.amount === '0.00' || order.amount === '0' || order.amount === 0) return reply(200);
  const params = purchase(order, products);
  if (!params) return reply(400);
  if (!params.value) return reply(200);
  const live = env.KOFI_MODE === 'live';
  const db = env.KOFI_DB;
  if (!env.GA4_API_SECRET || !db || (!live && env.KOFI_MODE !== 'test')) return reply(503);

  const key = env.KOFI_MODE + ':' + params.transaction_id;
  let claimed = false;
  let failure = 'request_setup';
  let timeout;
  try {
    await db.prepare('CREATE TABLE IF NOT EXISTS kofi_receipts (id TEXT PRIMARY KEY, state TEXT NOT NULL, updated INTEGER NOT NULL)').run();
    const claim = await db.prepare(`INSERT INTO kofi_receipts VALUES (?, 'pending', unixepoch())
      ON CONFLICT(id) DO UPDATE SET state='pending', updated=unixepoch()
      WHERE state NOT IN ('sent','pending') OR (state='pending' AND updated < unixepoch()-30)`).bind(key).run();
    if (!claim.meta.changes) {
      const row = await db.prepare('SELECT state FROM kofi_receipts WHERE id=?').bind(key).first();
      return reply(row?.state === 'sent' ? 200 : 503);
    }
    claimed = true;
    const url = new URL(live ? '/mp/collect' : '/debug/mp/collect', 'https://www.google-analytics.com');
    url.searchParams.set('measurement_id', 'G-VWK8W88VNL');
    url.searchParams.set('api_secret', env.GA4_API_SECRET);
    const controller = new AbortController();
    timeout = setTimeout(() => controller.abort(), 8000);
    failure = 'network_error';
    const response = await fetch(url.href, {
      method: 'POST', redirect: 'manual', signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: params.transaction_id,
        consent: { ad_user_data: 'DENIED', ad_personalization: 'DENIED' },
        events: [{ name: 'purchase', params }]
      })
    });
    if (!response.ok) {
      failure = 'http_' + response.status;
      throw new Error();
    }
    if (!live) {
      failure = 'invalid_response';
      const { validationMessages } = await response.json();
      if (validationMessages?.length !== 0) {
        const first = validationMessages?.[0];
        const code = first?.validationCode ?? 'invalid';
        const field = first?.fieldPath ?? '';
        if (/^[A-Z_]+$/.test(code) && /^[a-zA-Z0-9._[\]]*$/.test(field)) {
          failure = (code + ':' + field).slice(0, 100);
        }
        throw new Error();
      }
    }
    failure = 'storage_error';
    await db.prepare("UPDATE kofi_receipts SET state='sent', updated=unixepoch() WHERE id=?").bind(key).run();
    return reply(200);
  } catch (error) {
    if (failure === 'network_error' && error.name === 'AbortError') failure = 'timeout';
    if (claimed) await db.prepare("UPDATE kofi_receipts SET state=? WHERE id=? AND state='pending'").bind(failure, key).run().catch(() => {});
    return reply(503);
  } finally {
    clearTimeout(timeout);
  }
}
