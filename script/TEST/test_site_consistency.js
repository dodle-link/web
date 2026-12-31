'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..', '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('Noe model defaults are independent for each new model', () => {
  const context = { window: {} };
  vm.runInNewContext(read('script/noe-initial-model.js'), context);
  const defaults = context.window.noeInitialModel;
  const state = defaults.createState();
  assert.equal(state.energy, 72);
  assert.equal(state.curiosity, 50);
  assert.equal(state.cycle, 0);
  assert.equal(typeof state.createdAt, 'number');

  const rules = defaults.createRules();
  rules[0].condition.value = 99;
  assert.equal(defaults.createRules()[0].condition.value, 20);
  const behavior = defaults.createBehavior();
  behavior[1][1] = 99;
  assert.equal(defaults.createBehavior()[1][1], 20);
  const goals = defaults.createGoals();
  goals[0].target.energyMin = 99;
  assert.equal(defaults.createGoals()[0].target.energyMin, 20);
});

test('homepage, README, service worker, and package versions match', () => {
  const pkg = JSON.parse(read('package.json'));
  const homepage = read('index.html').match(/<meta name="version" content="([^"]+)"/)[1];
  const readme = read('readme.md').match(/^# Dodle Search v(\S+)/m)[1];
  const cache = read('sw.js').match(/const CACHE = 'dodle-v([^']+)'/)[1];

  assert.equal(homepage, pkg.version);
  assert.equal(readme, pkg.version);
  assert.equal(cache, pkg.version);
  assert.ok(fs.existsSync(path.join(root, 'doc', `CHANGELOG_v${pkg.version}.md`)));
});

test('every interface language defines the same translation keys', () => {
  const context = { window: {} };
  vm.runInNewContext(read('script/translations.js'), context);
  const translations = context.window.dodleTranslations;
  const expected = Object.keys(translations.en).sort();

  for (const [language, strings] of Object.entries(translations)) {
    assert.deepEqual(Object.keys(strings).sort(), expected, `${language} keys differ from en`);
  }
});

test('sitemap lists every public page', () => {
  const sitemap = read('sitemap.xml');
  const pages = ['about.html', 'privacy.html', 'blog/index.html', 'blog/traditional-snacks/index.html'];

  for (const page of pages) {
    const url = `https://dodle.link/${page.replace(/index\.html$/, '')}`;
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), `sitemap is missing ${url}`);
  }
});

test('blog feed lists every article', () => {
  const feed = read('blog/feed.xml');
  assert.ok(feed.includes('https://dodle.link/blog/traditional-snacks/'));
});

test('service worker activation removes obsolete caches', async () => {
  const listeners = {};
  const deleted = [];
  const context = {
    self: {
      addEventListener: (type, listener) => { listeners[type] = listener; },
      clients: { claim: async () => {} },
      skipWaiting: async () => {}
    },
    caches: {
      keys: async () => ['dodle-v1.3.0', 'dodle-v1.4.0', 'unrelated-cache'],
      delete: async key => { deleted.push(key); }
    }
  };
  vm.runInNewContext(read('sw.js'), context);

  let activation;
  listeners.activate({ waitUntil: promise => { activation = promise; } });
  await activation;

  assert.deepEqual(deleted, ['dodle-v1.3.0', 'dodle-v1.4.0', 'unrelated-cache']);
});
