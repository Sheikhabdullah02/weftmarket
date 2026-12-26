// Needs the database from database/setup.sql. It adds its own accounts and products, then removes them.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('./server');
const db = require('./config/db');
const totals = require('./config/totals');

let server, base, category;
const products = [], emails = [];

const call = async (method, path, token, body) => {
    const res = await fetch(base + path, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
        body: body && JSON.stringify(body)
    });
    return { status: res.status, body: await res.json() };
};
const newProduct = async (stock, price = 10) => {
    const [r] = await db.query('INSERT INTO products (category_id, name, price, stock_quantity) VALUES (?, "Test item", ?, ?)', [category, price, stock]);
    products.push(r.insertId);
    return r.insertId;
};
const newCustomer = async () => {
    const email = `test-${Date.now()}-${emails.length}@example.com`, password = 'long enough';
    emails.push(email);
    assert.equal((await call('POST', '/auth/register', null, { full_name: 'Test', email, password })).status, 201);
    return (await call('POST', '/auth/login', null, { email, password })).body.token;
};
const stockOf = async (id) => (await db.query('SELECT stock_quantity s FROM products WHERE id = ?', [id]))[0][0].s;

before(async () => {
    server = app.listen(0);
    base = `http://localhost:${server.address().port}/api`;
    category = (await db.query('SELECT id FROM categories LIMIT 1'))[0][0].id;
});
after(async () => {
    const [users] = await db.query('SELECT id FROM users WHERE email IN (?)', [emails]);
    const ids = users.map((u) => u.id);
    await db.query('DELETE oi FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.user_id IN (?)', [ids]);
    for (const table of ['orders', 'cart']) await db.query(`DELETE FROM ${table} WHERE user_id IN (?)`, [ids]);
    await db.query('DELETE FROM users WHERE id IN (?)', [ids]);
    await db.query('DELETE FROM products WHERE id IN (?)', [products]);
    await db.end();
    server.close();
});

test('totals add VAT, and delivery below £50', () => {
    assert.deepEqual(totals([{ price: '49.99', quantity: 1 }]), { subtotal: '49.99', shipping: '4.99', vat: '10.00', total: '64.98', toFreeShipping: '0.01' });
    assert.equal(totals([{ price: '25.00', quantity: 2 }]).total, '60.00');
    assert.equal(totals([]).total, '0.00');
});

test('the saved order costs what the cart showed, and stock goes down', async () => {
    const me = await newCustomer(), id = await newProduct(5);
    await call('POST', '/cart/add', me, { product_id: id, quantity: 2, size: 'M', color: 'Black' });
    const cart = (await call('GET', '/cart', me)).body;
    const order = await call('POST', '/orders/create', me, { shipping_address: '1 Test Street' });
    assert.equal(order.status, 201);
    assert.equal(order.body.total, cart.total);
    assert.equal((await call('GET', '/orders/my-orders', me)).body[0].total_amount, cart.total);
    assert.equal(await stockOf(id), 3);
    assert.equal((await call('GET', '/cart', me)).body.items.length, 0);
});

test('an order that runs out of stock saves nothing', async () => {
    const me = await newCustomer(), plenty = await newProduct(5), few = await newProduct(1);
    await call('POST', '/cart/add', me, { product_id: plenty, quantity: 1 });
    await call('POST', '/cart/add', me, { product_id: few, quantity: 2 });
    assert.equal((await call('POST', '/orders/create', me, { shipping_address: '1 Test Street' })).status, 409);
    assert.equal(await stockOf(plenty), 5);
    assert.equal((await call('GET', '/orders/my-orders', me)).body.length, 0);
    assert.equal((await call('GET', '/cart', me)).body.items.length, 2);
});

test('two people cannot both buy the last one', async () => {
    const id = await newProduct(1), both = [await newCustomer(), await newCustomer()];
    for (const t of both) await call('POST', '/cart/add', t, { product_id: id, quantity: 1 });
    const results = await Promise.all(both.map((t) => call('POST', '/orders/create', t, { shipping_address: '1 Test Street' })));
    assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
    assert.equal(await stockOf(id), 0);
});

test('bad quantities, bad logins and other people\'s pages are refused', async () => {
    const me = await newCustomer(), id = await newProduct(5);
    for (const quantity of [-1, 0, 1.5, '2', null]) {
        assert.equal((await call('POST', '/cart/add', me, { product_id: id, quantity })).status, 400);
    }
    assert.equal((await call('POST', '/auth/login', null, { email: { email: 1 }, password: 'long enough' })).status, 400);
    assert.equal((await call('GET', '/cart')).status, 401);
    assert.equal((await call('GET', '/cart', 'made-up')).status, 401);
    assert.equal((await call('GET', '/admin/orders', me)).status, 403);
});

test('an admin can change an order, but not delete a product people bought', async () => {
    const me = await newCustomer(), id = await newProduct(5);
    await call('POST', '/cart/add', me, { product_id: id, quantity: 1 });
    const { orderId } = (await call('POST', '/orders/create', me, { shipping_address: '1 Test Street' })).body;
    await newCustomer();
    const email = emails.at(-1);
    await db.query('UPDATE users SET role = "admin" WHERE email = ?', [email]);
    const admin = (await call('POST', '/auth/login', null, { email, password: 'long enough' })).body.token;
    assert.equal((await call('PUT', `/admin/orders/${orderId}/status`, admin, { status: 'shipped' })).status, 200);
    assert.equal((await call('PUT', `/admin/orders/${orderId}/status`, admin, { status: 'lost' })).status, 400);
    assert.equal((await call('DELETE', `/admin/products/${id}`, admin)).status, 409);
    assert.equal((await call('DELETE', `/admin/products/${await newProduct(1)}`, admin)).status, 200);
});
