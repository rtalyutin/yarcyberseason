import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const read = file => readFileSync(new URL('../' + file, import.meta.url));
const sha = value => createHash('sha256').update(value).digest('hex');
const receipt = JSON.parse(read('docs/ycs/r05/receipt.json'));
assert.equal(receipt.dirty,false);
for(const value of [...Object.values(receipt.original), ...Object.values(receipt.revisions)])
  assert.match(value,/^[a-f0-9]{40}$/);
const matrix = read('docs/ycs/r05/matrix.json');
assert.equal(sha(matrix),receipt.matrix);
assert.equal(sha(read('docs/ycs/r05/import.json')),receipt.migration);
const rows=JSON.parse(matrix);
assert.deepEqual(rows.map(row=>row.pair),['old-old','old-new','new-old','new-new']);
for(const row of rows) {
  assert.ok(row.logout && row.repeatLogin && row.miniAppShell && row.privateOriginRejected);
  assert.equal(row.dotaRows,47);
  assert.equal(row.links,row.pair.endsWith('-new')?9:0);
}
assert.deepEqual(rows.at(-1).public,{keys:47,linked:8,channels:9});
assert.equal(rows.at(-1).rollback,'revocation persisted');
const doc=JSON.parse(read('contracts/ycs/v1/openapi.json'));
const pinned=JSON.parse(read('docs/ycs/r05/wire-hashes.json'));
for(const [kind,hashes] of Object.entries(pinned)){
  const source=kind==='paths'?doc.paths:doc.components.schemas;
  for(const [name,hash] of Object.entries(hashes))
    assert.equal(sha(JSON.stringify(source[name])),hash,'Breaking change to '+name+'. Use a versioned adapter.');
}
if(doc.info.version===receipt.version)assert.equal(sha(read('contracts/ycs/v1/openapi.json')),receipt.contract);
console.log('Verified R0.5 matrix',receipt.revisions,receipt.contract);
