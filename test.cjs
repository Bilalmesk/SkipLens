const {resolve,rules,paths} = require('./SkipLens.user.js');
const assert = require('node:assert/strict');
const target = 'https://example.org/a?b=2&c=3#part';
const encode = s => Buffer.from(s).toString('base64url');
for (const [host,key] of rules) {
  const base = 'https://' + host + (paths[host] || '/') + '?' + key + '=';
  for (const v of [encodeURIComponent(target),encode(target),encode(encode(target))])
    assert.equal(resolve(base + v),target);
  assert.equal(resolve(base + encode(target) + '&' + key + '=1'),null);
}
const prefix = 'https://sfl.gl/?u=';
assert.equal(resolve(prefix + encode('https://coinilium.net/?id=' + encode(target))),target);
for (const v of ['javascript:alert(1)','http://example.org','https://localhost','https://127.0.0.1','https://user@example.org',prefix,'%%%','https://example.org:8080'])
  assert.equal(resolve(prefix + encode(v)),null);
assert.equal(resolve('https://www.google.com/search?q=' + encode(target)),null);
assert.equal(resolve('https://fake.sfl.gl/?u=' + encode(target)),null);
console.log('Passed for', rules.size, 'host rules');
