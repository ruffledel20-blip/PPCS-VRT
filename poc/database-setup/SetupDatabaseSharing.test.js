'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const sourcePath = path.resolve(__dirname, '../../SetupDatabase.gs');
const source = fs.readFileSync(sourcePath, 'utf8');

function makeHarness(options) {
  const settings = Object.assign({
    name: 'PPCS Database - Development',
    description: 'PPCS-VRT:DEVELOPMENT-DATABASE:SETUP-OWNED:V1',
    access: 'PRIVATE',
    permission: 'VIEW',
    throwOnSet: false,
    ignoreSet: false
  }, options || {});

  const file = {
    setCalls: 0,
    getDescription() { return settings.description; },
    setDescription(value) { settings.description = value; },
    getSharingAccess() { return settings.access; },
    getSharingPermission() { return settings.permission; },
    setSharing(access, permission) {
      this.setCalls += 1;
      if (settings.throwOnSet) throw new Error('Sharing restricted by administrator');
      if (!settings.ignoreSet) {
        settings.access = access;
        settings.permission = permission;
      }
    }
  };

  let fileLookupCount = 0;
  const DriveApp = {
    Access: { ANYONE_WITH_LINK: 'ANYONE_WITH_LINK' },
    Permission: { EDIT: 'EDIT' },
    getFileById(id) {
      fileLookupCount += 1;
      assert.strictEqual(id, 'synthetic-development-id');
      return file;
    }
  };

  const api = new Function('DriveApp', source +
    '\nreturn {' +
    'inspect: _inspectPpcsDatabaseSharing_,' +
    'ensure: _ensurePpcsDatabaseSharing_,' +
    'assertDatabase: _assertPpcsDevelopmentDatabase_' +
    '};')(DriveApp);

  const spreadsheet = {
    getName() { return settings.name; },
    getId() { return 'synthetic-development-id'; }
  };

  return { api, spreadsheet, file, settings, getFileLookupCount: () => fileLookupCount };
}

let passed = 0;
function test(name, callback) {
  try {
    callback();
    passed += 1;
    process.stdout.write('PASS ' + name + '\n');
  } catch (error) {
    process.stderr.write('FAIL ' + name + ': ' + error.message + '\n');
    process.exitCode = 1;
  }
}

test('sets Anyone with the link — Editor on the marked development database', () => {
  const h = makeHarness();
  const result = h.api.ensure(h.spreadsheet);
  assert.strictEqual(result.sharingAccess, 'ANYONE_WITH_LINK');
  assert.strictEqual(result.sharingPermission, 'EDIT');
  assert.strictEqual(result.sharingChanged, true);
  assert.strictEqual(result.sharingMatchesTarget, true);
  assert.strictEqual(h.file.setCalls, 1);
});

test('is idempotent when the required sharing permission already exists', () => {
  const h = makeHarness({ access: 'ANYONE_WITH_LINK', permission: 'EDIT' });
  const result = h.api.ensure(h.spreadsheet);
  assert.strictEqual(result.sharingChanged, false);
  assert.strictEqual(h.file.setCalls, 0);
});

test('read-only inspection reports mismatch without changing sharing', () => {
  const h = makeHarness();
  const result = h.api.inspect(h.spreadsheet);
  assert.strictEqual(result.sharingMatchesTarget, false);
  assert.strictEqual(h.file.setCalls, 0);
});

test('rejects a differently named workbook before changing sharing', () => {
  const h = makeHarness({ name: 'Production Database' });
  assert.throws(() => h.api.ensure(h.spreadsheet), /expected the development workbook/);
  assert.strictEqual(h.file.setCalls, 0);
});

test('rejects a same-named workbook without the PPCS setup marker', () => {
  const h = makeHarness({ description: 'Unrelated workbook' });
  assert.throws(() => h.api.ensure(h.spreadsheet), /does not contain the PPCS development setup marker/);
  assert.strictEqual(h.file.setCalls, 0);
});

test('reports a clear error when Google Drive or policy blocks link sharing', () => {
  const h = makeHarness({ throwOnSet: true });
  assert.throws(() => h.api.ensure(h.spreadsheet), /organization administrator may block link sharing/);
  assert.strictEqual(h.file.setCalls, 1);
});

test('fails verification if Google Drive does not apply the requested setting', () => {
  const h = makeHarness({ ignoreSet: true });
  assert.throws(() => h.api.ensure(h.spreadsheet), /did not confirm the required Anyone with the link/);
  assert.strictEqual(h.file.setCalls, 1);
});

process.stdout.write('\n' + passed + '/7 synthetic sharing tests passed.\n');
if (passed !== 7) process.exitCode = 1;
