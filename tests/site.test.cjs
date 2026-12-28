// Tests for the website in MariaKarra_new_version. Run with: node --test tests/site.test.cjs
// A test marked "todo" describes a known bug: it is reported, but does not fail the run.
const { test } = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const site = path.join(__dirname, '../MariaKarra_new_version');
const read = (file) => fs.readFileSync(path.join(site, file), 'utf8');
const files = new Set(execFileSync('git', ['-c', `safe.directory=${path.dirname(__dirname).replaceAll('\\', '/')}`, 'ls-files', '-z'], { cwd: site, encoding: 'utf8', maxBuffer: 1e8 }).split('\0'));
const projects = vm.runInNewContext(read('js/projects.js') + ';projects');

// Opens project.html?id=... without a browser
function open(id) {
  const made = [];
  const element = () => ({ dataset: {}, appendChild(child) { made.push(child); } });
  const found = {};
  const get = (name) => (found[name] ??= element());
  vm.runInNewContext(read('js/projects.js') + read('js/project.js'), {
    window: { location: { href: `https://example.org/project.html?id=${id}` } }, console: { log() {} },
    document: { querySelector: get, getElementById: get, createElement: element },
  });
  return { found, thumbnails: made };
}

test('every picture exists, with the same upper and lower case', () => {
  const missing = projects.flatMap((p) => p.images).filter((image) => !files.has(image.replace(/^\.\//, '')));
  assert.deepEqual([...missing], []);
});

test('every project has its own id, a title and a known category', () => {
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length);
  for (const p of projects) {
    assert.ok(p.title && p.images.length > 0, p.id);
    assert.ok(['art', 'game-art'].includes(p.category), p.category);
  }
});

test('every project page opens', () => {
  for (const p of projects) {
    const page = open(p.id);
    assert.equal(page.found['.project-title'].textContent, p.title);
    assert.equal(page.thumbnails.length, p.images.length);
  }
});

test('the first thumbnail is marked as the active one', { todo: 'a space is missing between the two class names in project.js' }, () => {
  assert.ok(open('1').thumbnails[0].className.split(' ').includes('active-thumbnail'));
});

test('an unknown project does not break the page', { todo: 'project.js assumes that the project exists' }, () => {
  open('does-not-exist');
});

test('no addresses of the own computer are left in the scripts', { todo: 'index.js still contains localhost:1234' }, () => {
  assert.doesNotMatch(read('index.js'), /localhost/);
});
