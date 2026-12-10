const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function loadDashboardLogic() {
  const scriptPath = path.join(__dirname, '..', 'script.js');
  const source = fs.existsSync(scriptPath) ? fs.readFileSync(scriptPath, 'utf8') : '';
  const context = { module: { exports: {} }, console };

  vm.runInNewContext(source, context, { filename: 'script.js' });
  return context.module.exports;
}

test('search logic returns only client records matching a client or business name', () => {
  const { filterClientRecords } = loadDashboardLogic();
  const records = [
    { client: 'Aarav Mehta', business: 'Northstar Foods' },
    { client: 'Nisha Kapoor', business: 'Verde Ventures' },
    { client: 'Rohan Shah', business: 'Kite & Co.' },
  ];

  assert.equal(typeof filterClientRecords, 'function');
  assert.deepEqual(filterClientRecords(records, 'verde'), [records[1]]);
  assert.deepEqual(filterClientRecords(records, 'rohan'), [records[2]]);
});

test('search logic returns every record when the query is empty', () => {
  const { filterClientRecords } = loadDashboardLogic();
  const records = [{ client: 'Aarav Mehta', business: 'Northstar Foods' }];

  assert.equal(typeof filterClientRecords, 'function');
  assert.deepEqual(filterClientRecords(records, '   '), records);
});

test('month filtering keeps November business and excludes December when no work was done', () => {
  const { filterClientRecords } = loadDashboardLogic();
  const records = [
    { client: 'Trippo Travels', business: 'Trippo Travels', monthKey: '2026-11', status: 'active', paymentStatus: 'paid' },
    { client: 'Maurice Applicances', business: 'Maurice Applicances', monthKey: '2026-08', status: 'active', paymentStatus: 'paid' },
  ];

  assert.deepEqual(
    filterClientRecords(records, { query: '', month: '2026-11', status: 'all', payment: 'all' }),
    [records[0]]
  );
  assert.deepEqual(
    filterClientRecords(records, { query: '', month: '2026-12', status: 'all', payment: 'all' }),
    []
  );
});

test('creating a client record calculates outstanding money and starts unarchived', () => {
  const { createClientRecord } = loadDashboardLogic();
  const record = createClientRecord({
    client: 'New Client',
    business: 'New Business',
    monthKey: '2026-11',
    total: '15000',
    received: '4500',
  }, 7);

  assert.deepEqual(JSON.parse(JSON.stringify(record)), {
    id: 'CL-008',
    client: 'New Client',
    business: 'New Business',
    month: 'November 2026',
    monthKey: '2026-11',
    total: 15000,
    received: 4500,
    outstanding: 10500,
    refund: 0,
    status: 'Active',
    paymentStatus: 'outstanding',
    ticket: '',
    archived: false,
  });
});
