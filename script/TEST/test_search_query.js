'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const script = fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8');
const context = {
  URLSearchParams,
  window: { localStorage: { getItem() { return null; } } },
  document: {
    documentElement: { classList: { toggle() {} } },
    readyState: 'loading',
    addEventListener() {}
  }
};
vm.runInNewContext(script, context);

test('homepage translations have complete matching keys', () => {
  const translationContext = { window: {} };
  const translationsScript = fs.readFileSync(path.join(__dirname, '..', 'translations.js'), 'utf8');
  vm.runInNewContext(translationsScript, translationContext);
  const translations = translationContext.window.dodleTranslations;
  const expectedKeys = Object.keys(translations.en).sort();
  const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const declaredKeys = [...homepage.matchAll(/data-i18n(?:-aria|-meta)?="([^"]+)"/g)].map(match => match[1]);

  for (const [language, entries] of Object.entries(translations)) {
    assert.deepEqual(Object.keys(entries).sort(), expectedKeys, language);
    for (const key of declaredKeys) {
      assert.equal(typeof entries[key], 'string', `${language}: ${key}`);
      assert.ok(entries[key].trim(), `${language}: ${key}`);
    }
  }
});

test('keeps the homepage version aligned with the README', () => {
  const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const readme = fs.readFileSync(path.join(root, 'readme.md'), 'utf8');
  const homepageVersion = homepage.match(/<meta name="version" content="([^"]+)"/);
  const readmeVersion = readme.match(/^Version: `([^`]+)`$/m);

  assert.ok(homepageVersion, 'homepage version metadata exists');
  assert.ok(readmeVersion, 'README version exists');
  assert.equal(homepageVersion[1], readmeVersion[1]);
});

test('preserves explicit operators', () => {
  assert.equal(context.interpretQuery('filetype:pdf climate report'), 'filetype:pdf climate report');
  assert.equal(context.interpretQuery('site:example.com climate pdf'), 'site:example.com climate pdf');
  assert.equal(context.interpretQuery('intext:accessibility report'), 'intext:accessibility report');
  assert.equal(context.interpretQuery('define:serendipity'), 'define:serendipity');
});

test('does not rewrite filenames or ordinary file-type mentions', () => {
  assert.equal(context.interpretQuery('report.pdf'), 'report.pdf');
  assert.equal(context.interpretQuery('PDF accessibility'), 'PDF accessibility');
  assert.equal(context.interpretQuery('meaning of pdf'), 'meaning of pdf');
});

test('converts clear natural-language file-type requests', () => {
  assert.equal(context.interpretQuery('research pdf'), 'research filetype:pdf');
  assert.equal(context.interpretQuery('climate report pdf files'), 'climate report filetype:pdf');
  assert.equal(context.interpretQuery('climate report as pdf'), 'climate report filetype:pdf');
});

test('preserves quoted phrases', () => {
  assert.equal(context.interpretQuery('"pdf about climate"'), '"pdf about climate"');
  assert.equal(context.interpretQuery('"sans chats"', 'fr'), '"sans chats"');
});

test('keeps existing natural-language operator conversions', () => {
  assert.equal(context.interpretQuery('reports after 2020'), 'reports after:2020-01-01');
  assert.equal(context.interpretQuery('birds without cats'), 'birds -cats');
});

test('converts clear natural-language requests for every search filter', () => {
  const examples = [
    ['climate on example.com', 'climate site:example.com'],
    ['birds without cats', 'birds -cats'],
    ['exact phrase climate change', '"climate change"'],
    ['research pdf', 'research filetype:pdf'],
    ['reports after 2020', 'reports after:2020-01-01'],
    ['reports before 2020-12-31', 'reports before:2020-12-31'],
    ['climate in the title research', 'climate intitle:research'],
    ['climate in the URL example.com', 'climate inurl:example.com'],
    ['climate in the text accessibility', 'climate intext:accessibility'],
    ['define serendipity', 'define:serendipity']
  ];

  for (const [input, expected] of examples) {
    assert.equal(context.interpretQuery(input), expected, input);
  }
});

test('adapts interpreted filters to each search engine', () => {
  const examples = [
    ['research pdf', 'en', 'duckduckgo', 'research filetype:pdf'],
    ['climate in the title research', 'en', 'duckduckgo', 'climate intitle:research'],
    ['climate in the URL example.com', 'en', 'duckduckgo', 'climate inurl:example.com'],
    ['climate in the text accessibility', 'en', 'duckduckgo', 'climate in the text accessibility'],
    ['reports after 2020', 'en', 'duckduckgo', 'reports after 2020-01-01'],
    ['climate in the text accessibility', 'en', 'brave', 'climate inbody:accessibility'],
    ['climate in the URL example.com', 'en', 'brave', 'climate in the URL example.com'],
    ['birds without cats', 'en', 'bing', 'birds NOT cats'],
    ['climate in the text accessibility', 'en', 'bing', 'climate inbody:accessibility'],
    ['inurl:', 'en', 'bing', 'in the URL'],
    ['reports after 2020', 'en', 'bing', 'reports after 2020-01-01'],
    ['define serendipity', 'en', 'bing', 'define serendipity']
  ];

  for (const [input, language, engine, expected] of examples) {
    assert.equal(context.interpretQuery(input, language, engine), expected, `${engine}: ${input}`);
  }
});

test('translates common search phrasing for every non-English locale', () => {
  const examples = [
    ['ja', '検索 2020年以降の気候', 'after:2020-01-01の気候'],
    ['zh', '搜索 2020年以后 气候', 'after:2020-01-01 气候'],
    ['th', 'ค้นหา หลังปี 2020 ภูมิอากาศ', 'after:2020-01-01 ภูมิอากาศ'],
    ['ko', '검색해줘 2020년 이후 기후', 'after:2020-01-01 기후'],
    ['fr', 'rechercher après 2020 climat', 'after:2020-01-01 climat'],
    ['de', 'suche nach nach 2020 Klima', 'after:2020-01-01 Klima']
  ];

  for (const [language, input, expected] of examples) {
    assert.equal(context.interpretQuery(input, language), expected, language);
  }
});

test('localizes site and exclusion phrasing with non-Latin search terms', () => {
  const examples = [
    ['ja', 'example.com で 気候', 'site:example.com 気候'],
    ['zh', '在 example.com 网站 气候', 'site:example.com 气候'],
    ['th', 'บน example.com เว็บไซต์ ภูมิอากาศ', 'site:example.com ภูมิอากาศ'],
    ['ko', 'example.com 사이트에서 기후', 'site:example.com 기후'],
    ['fr', 'sur example.com climat', 'site:example.com climat'],
    ['de', 'auf example.com Klima', 'site:example.com Klima'],
    ['ja', '猫を除く 鳥', '-猫 鳥'],
    ['zh', '排除 猫 鸟', '-猫 鸟'],
    ['th', 'ไม่รวม แมว นก', '-แมว นก'],
    ['ko', '고양이 제외 새', '-고양이 새'],
    ['fr', 'sans chats oiseaux', '-chats oiseaux'],
    ['de', 'ohne Kinder Vögel', '-Kinder Vögel']
  ];

  for (const [language, input, expected] of examples) {
    assert.equal(context.interpretQuery(input, language), expected, `${language}: ${input}`);
  }
});

test('extracts image-search subjects from supported image terms', () => {
  const examples = [
    ['image of human', 'human'],
    ['photos of mountain lake', 'mountain lake'],
    ['รูปของมนุษย์', 'มนุษย์'],
    ['ภาพแมว', 'แมว'],
    ['人間の画像', '人間'],
    ['人的照片', '人']
  ];

  for (const [input, expected] of examples) {
    assert.equal(context.getImageSearchQuery(input), expected, input);
  }
  assert.equal(context.getImageSearchQuery('imagination'), null);
  assert.equal(context.getImageSearchQuery('human portrait'), null);
});

test('detects the source language for image search subjects', () => {
  const examples = [
    ['รูปของมนุษย์', 'en', 'th'],
    ['사람 사진', 'en', 'ko'],
    ['人間の画像', 'en', 'ja'],
    ['图片 人物', 'en', 'zh'],
    ['image of 猫', 'en', 'zh'],
    ['photo de chat', 'en', 'fr'],
    ['Bild von Mensch', 'en', 'de'],
    ['photo de chat', 'fr', 'fr'],
    ['image of human', 'en', 'en']
  ];

  for (const [input, selectedLanguage, expected] of examples) {
    assert.equal(context.getImageSearchSourceLanguage(input, selectedLanguage), expected, input);
  }
});

test('sends non-English image subjects to the Argos API', async () => {
  let translationRequest;
  context.fetch = async (url, options) => {
    translationRequest = { url, options };
    return {
      ok: true,
      json: async () => ({ translated_text: 'human' })
    };
  };

  assert.equal(await context.translateImageQuery('มนุษย์', 'th'), 'human');
  assert.equal(translationRequest.url, 'https://api.dodle.link/translate');
  assert.equal(translationRequest.options.method, 'POST');
  assert.deepEqual(JSON.parse(translationRequest.options.body), { text: 'มนุษย์', source: 'th' });
  assert.equal(await context.translateImageQuery('human', 'en'), 'human');
});