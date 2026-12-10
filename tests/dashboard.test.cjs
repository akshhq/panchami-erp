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
