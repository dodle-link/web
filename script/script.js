window.noeWebPixel = true;

function readPreference(key, fallback) {
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function savePreference(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {}
}

const languageControlLabels = {
  en: 'Choose language', ja: '言語を選択', zh: '选择语言', th: 'เลือกภาษา',
  ko: '언어 선택', fr: 'Choisir la langue', de: 'Sprache auswählen'
};

const searchEngines = {
  google: 'https://www.google.com/search',
  duckduckgo: 'https://duckduckgo.com/',
  brave: 'https://search.brave.com/search',
  bing: 'https://www.bing.com/search'
};
const searchEngineOperators = {
  google: { site: 'site', filetype: 'filetype', after: 'after', before: 'before', intitle: 'intitle', inurl: 'inurl', intext: 'intext', define: 'define', exclude: '-' },
  duckduckgo: { site: 'site', filetype: 'filetype', intitle: 'intitle', inurl: 'inurl', exclude: '-' },
  brave: { site: 'site', filetype: 'filetype', intitle: 'intitle', intext: 'inbody', exclude: '-' },
  bing: { site: 'site', filetype: 'filetype', intitle: 'intitle', intext: 'inbody', exclude: 'NOT' }
};
const imageSearchTerms = [
  'image', 'images', 'picture', 'pictures', 'photo', 'photos',
  '画像', 'イメージ', '写真', '图片', '圖片', '图像', '圖像', '照片',
  'รูปภาพ', 'รูป', 'ภาพ', '이미지', '사진', 'bild', 'bilder', 'foto', 'fotos', 'abbildung', 'abbildungen'
];
const historyKey = 'dodle-history';
const historyLimit = 8;

function isDarkPreferred() {
  const stored = readPreference('dodle-theme', '');
  if (stored) return stored !== 'light';
  return !(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
}

document.documentElement.classList.toggle('dark', isDarkPreferred());

function init() {
  const form = document.querySelector('.search-form');
  let input = document.querySelector('#search-input');
  if (window.matchMedia('(max-width: 700px)').matches) {
    const textarea = document.createElement('textarea');
    textarea.id = input.id;
    textarea.maxLength = input.maxLength;
    textarea.placeholder = input.placeholder;
    textarea.autocomplete = input.autocomplete;
    textarea.spellcheck = input.spellcheck;
    textarea.rows = 1;
    input.replaceWith(textarea);
    input = textarea;
  }
  const searchQuery = document.querySelector('#search-query');
  const clearButton = document.querySelector('.clear-button');
  const searchButton = document.querySelector('.search-button');
  const searchPreview = document.querySelector('.search-preview');
  const searchPreviewQuery = searchPreview.querySelector('code');
  const themeToggle = document.querySelector('.theme-toggle');
  const noeToggle = document.querySelector('#noe-toggle');
  const luckyButton = document.querySelector('.lucky-button');
  const searchStatus = document.querySelector('.search-status');
  const languageToggle = document.querySelector('.language-toggle');
  const languageMenu = document.querySelector('.language-menu');
  const languageOptions = [...document.querySelectorAll('[data-language]')];
  const engineToggle = document.querySelector('#search-engine');
  const engineValue = document.querySelector('#search-engine-value');
  const engineMenu = document.querySelector('#search-engine-menu');
  const engineOptions = [...engineMenu.querySelectorAll('[data-engine]')];
  const engineSummary = document.querySelector('#search-engine-summary');
  let currentLanguage = 'en';
  let hasGeneratedPrompt = false;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  noeToggle.checked = readPreference('dodle-noe', 'off') === 'on';
  noeToggle.parentElement.hidden = false;
  noeToggle.addEventListener('change', () => {
    savePreference('dodle-noe', noeToggle.checked ? 'on' : 'off');
    window.noeActivity.setEnabled(noeToggle.checked);
    window.noePixel.setEnabled(noeToggle.checked);
  });

  const translations = window.dodleTranslations;

  function setTheme(isDark, persist = true) {
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.toggle('dark', isDark);
    themeToggle.setAttribute('aria-pressed', String(isDark));
    const language = translations[document.documentElement.lang] || translations.en;
    const label = isDark ? language.themeLight : language.themeDark;
    themeToggle.setAttribute('aria-label', label);
    themeToggle.title = label;
    if (persist) savePreference('dodle-theme', isDark ? 'dark' : 'light');
  }

  setTheme(isDarkPreferred(), false);
  themeToggle.addEventListener('click', () => setTheme(!document.body.classList.contains('dark')));

  function setLanguage(language, persist = true) {
    const selectedLanguage = translations[language] ? language : 'en';
    const translation = translations[selectedLanguage];
    currentLanguage = selectedLanguage;
    document.documentElement.lang = selectedLanguage;
    document.title = translation.pageTitle;
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const key = element.dataset.i18n;
      if (translation[key]) element.textContent = translation[key];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(element => {
      const key = element.dataset.i18nAria;
      if (translation[key]) element.setAttribute('aria-label', translation[key]);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(element => {
      const key = element.dataset.i18nTitle;
      if (translation[key]) element.title = translation[key];
    });
    input.placeholder = translation.searchPlaceholder;
    luckyButton.textContent = hasGeneratedPrompt ? translation.curiousAgain : translation.curiousButton;
    clearButton.setAttribute('aria-label', translation.clear);
    languageToggle.textContent = languageOptions.find(option => option.dataset.language === selectedLanguage).textContent;
    languageToggle.setAttribute('aria-label', `${languageToggle.textContent}, ${languageControlLabels[selectedLanguage]}`);
    languageMenu.setAttribute('aria-label', languageControlLabels[selectedLanguage]);
    const description = document.querySelector('[data-i18n-meta="description"]');
    if (description) description.content = translation.description || 'A simple search page for a less distracting web.';
    const themeLabel = document.body.classList.contains('dark') ? translation.themeLight : translation.themeDark;
    themeToggle.setAttribute('aria-label', themeLabel);
    themeToggle.title = themeLabel;
    languageOptions.forEach(option => option.setAttribute('aria-selected', String(option.dataset.language === selectedLanguage)));
    if (persist) savePreference('dodle-language', selectedLanguage);
  }

  window.initLanguageMenu(languageToggle, languageMenu, languageOptions, language => setLanguage(language));
  setLanguage(window.dodleLanguage(), false);

  const text = () => translations[currentLanguage] || translations.en;

  function updateClearButton() {
    clearButton.classList.toggle('visible', input.value.length > 0);
  }

  function resizeSearchInput() {
    if (!(input instanceof HTMLTextAreaElement)) return;
    input.style.height = 'auto';
    input.style.height = `${input.scrollHeight}px`;
  }

  function isIncompleteOperatorQuery(value, engine) {
    const query = value.trim();
    const operatorMatch = /^(site|filetype|after|before|intitle|inurl|intext|define):$/i.exec(query);
    if (operatorMatch) {
      const supportedOperators = searchEngineOperators[engine] || searchEngineOperators.google;
      return Boolean(supportedOperators[operatorMatch[1].toLowerCase()]);
    }
    return /^(?:-|"")$/i.test(query);
  }

  function selectedSearchEngine() {
    const selectedOption = engineOptions.find(option => option.getAttribute('aria-selected') === 'true');
    return selectedOption ? selectedOption.dataset.engine : 'google';
  }

  function updateSearchPreview() {
    const query = input.value.trim();
    const engine = selectedSearchEngine();
    const interpretedQuery = interpretQuery(input.value, currentLanguage, engine);
    const imageQuery = getImageSearchQuery(input.value);
    const incomplete = isIncompleteOperatorQuery(query, engine);
    searchPreview.hidden = !query || (interpretedQuery === query && !imageQuery);
    searchPreviewQuery.textContent = imageQuery || interpretedQuery;
    searchButton.disabled = incomplete;

    if (incomplete) {
      searchStatus.textContent = text().operatorNeedsValue;
      searchStatus.dataset.message = 'operator-needs-value';
    } else if (searchStatus.dataset.message === 'operator-needs-value') {
      searchStatus.textContent = '';
      delete searchStatus.dataset.message;
    }
  }

  input.addEventListener('input', () => {
    resizeSearchInput();
    form.classList.remove('prompt-generated');
    updateClearButton();
    updateSearchPreview();
  });
  if (input instanceof HTMLTextAreaElement) {
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        form.requestSubmit(searchButton);
      }
    });
  }
  clearButton.addEventListener('click', () => {
    input.value = '';
    resizeSearchInput();
    form.classList.remove('prompt-generated');
    updateClearButton();
    updateSearchPreview();
    input.focus();
  });

  luckyButton.addEventListener('click', () => {
    const languageWords = window.lazyCuriousWordsByLanguage[currentLanguage];
    const promptSource = languageWords || window.lazyCuriousWordsByLanguage.en;
    const prompt = promptSource.getRandom();
    if (!prompt) return;

    hasGeneratedPrompt = true;
    input.value = prompt;
    resizeSearchInput();
    updateClearButton();
    updateSearchPreview();
    luckyButton.textContent = text().curiousAgain;
    form.classList.add('prompt-generated');
    input.focus({ preventScroll: true });
    form.classList.remove('prompt-flash');
    void form.offsetWidth;
    form.classList.add('prompt-flash');
  });
  form.addEventListener('animationend', () => form.classList.remove('prompt-flash'));

  const newTabToggle = document.querySelector('#search-new-tab');
  const historyToggle = document.querySelector('#search-history-toggle');
  const historyClear = document.querySelector('.history-clear');
  const historyList = document.querySelector('#search-history');

  function applySearchTarget() {
    const selectedOption = engineOptions.find(option => option.getAttribute('aria-selected') === 'true');
    const selectedEngine = selectedOption ? selectedOption.dataset.engine : 'google';
    form.action = searchEngines[selectedEngine] || searchEngines.google;
    if (newTabToggle.checked) {
      form.setAttribute('target', '_blank');
      form.setAttribute('rel', 'noopener noreferrer');
    } else {
      form.removeAttribute('target');
      form.removeAttribute('rel');
    }
  }

  function loadHistory() {
    try {
      const items = JSON.parse(readPreference(historyKey, '[]'));
      return Array.isArray(items) ? items.filter(item => typeof item === 'string').slice(0, historyLimit) : [];
    } catch {
      return [];
    }
  }

  function renderHistory() {
    const items = historyToggle.checked ? loadHistory() : [];
    historyList.replaceChildren(...items.map(item => {
      const option = document.createElement('option');
      option.value = item;
      return option;
    }));
    historyClear.hidden = loadHistory().length === 0;
  }

  const storedEngine = readPreference('dodle-engine', 'google');
  function setEngine(engine, persist = true) {
    const selectedEngine = searchEngines[engine] ? engine : 'google';
    const selectedOption = engineOptions.find(option => option.dataset.engine === selectedEngine);
    engineOptions.forEach(option => option.setAttribute('aria-selected', String(option === selectedOption)));
    engineValue.textContent = selectedOption.textContent;
    engineSummary.textContent = selectedOption.textContent;
    applySearchTarget();
    updateSearchPreview();
    if (persist) savePreference('dodle-engine', selectedEngine);
  }

  window.initOptionMenu(engineToggle, engineMenu, engineOptions, 'engine', engine => setEngine(engine));
  setEngine(storedEngine, false);
  newTabToggle.checked = readPreference('dodle-newtab', 'on') === 'on';
  historyToggle.checked = readPreference('dodle-history-on', 'off') === 'on';
  applySearchTarget();
  renderHistory();

  newTabToggle.addEventListener('change', () => {
    savePreference('dodle-newtab', newTabToggle.checked ? 'on' : 'off');
    applySearchTarget();
  });
  historyToggle.addEventListener('change', () => {
    savePreference('dodle-history-on', historyToggle.checked ? 'on' : 'off');
    renderHistory();
  });
  historyClear.addEventListener('click', () => {
    savePreference(historyKey, '[]');
    renderHistory();
    searchStatus.textContent = text().historyCleared;
    historyToggle.focus();
  });

  document.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    const isTyping = target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
    if (event.key === '/' && !isTyping) {
      event.preventDefault();
      input.focus();
      input.select();
    } else if (event.key === 'Escape' && target === input && input.value) {
      event.preventDefault();
      input.value = '';
      resizeSearchInput();
      updateClearButton();
      updateSearchPreview();
    }
  });

  form.addEventListener('submit', event => {
    if (isIncompleteOperatorQuery(input.value)) {
      event.preventDefault();
      updateSearchPreview();
      return;
    }
    searchStatus.textContent = '';
    const query = input.value.trim();
    const imageQuery = getImageSearchQuery(query);
    if (imageQuery) {
      event.preventDefault();
      const imageTab = newTabToggle.checked ? window.open('about:blank', '_blank') : null;
      const sourceLanguage = getImageSearchSourceLanguage(query, currentLanguage);
      translateImageQuery(imageQuery, sourceLanguage).then(translatedQuery => {
        const searchUrl = new URL('https://same.energy/search');
        searchUrl.searchParams.set('q', translatedQuery || imageQuery);
        if (historyToggle.checked && query) {
          savePreference(historyKey, JSON.stringify([query, ...loadHistory().filter(item => item !== query)].slice(0, historyLimit)));
          renderHistory();
        }
        if (imageTab && !imageTab.closed) {
          imageTab.opener = null;
          imageTab.location.href = searchUrl.href;
        } else {
          window.location.assign(searchUrl.href);
        }
      }).catch(() => {
        searchStatus.textContent = text().imageSearchFailed;
        if (imageTab && !imageTab.closed) imageTab.close();
      });
      return;
    }
    searchQuery.value = interpretQuery(input.value, currentLanguage, selectedSearchEngine());
    if (historyToggle.checked && query) {
      savePreference(historyKey, JSON.stringify([query, ...loadHistory().filter(item => item !== query)].slice(0, historyLimit)));
      renderHistory();
    }
  });
  input.removeAttribute('name');
  searchQuery.disabled = false;

  // Skip autofocus on touch devices so the keyboard does not cover the page.
  if (hasFinePointer) input.focus();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

const localizedQueryRules = {
  ja: [
    [/^(?:検索して|検索|探して)\s*/u, ''],
    [/([\w.-]+\.[a-z]{2,})\s*で/u, 'site:$1 '],
    [/([\p{L}\p{N}_-]+)\s*を除く/u, '-$1'],
    [/([0-9]{4})年以降/u, 'after:$1-01-01'],
    [/([0-9]{4})年以前/u, 'before:$1-01-01']
  ],
  zh: [
    [/^(?:请)?(?:搜索|查找)\s*/u, ''],
    [/在\s*([\w.-]+\.[a-z]{2,})\s*(?:网站|上)/u, 'site:$1 '],
    [/(?:排除|不含)\s*([\p{L}\p{N}_-]+)/u, '-$1'],
    [/([0-9]{4})年以后/u, 'after:$1-01-01'],
    [/([0-9]{4})年之前/u, 'before:$1-01-01']
  ],
  th: [
    [/^(?:ช่วย)?ค้นหา\s*/u, ''],
    [/บน\s*([\w.-]+\.[a-z]{2,})(?:\s*เว็บไซต์)?/u, 'site:$1 '],
    [/ไม่รวม\s*([\p{L}\p{N}_-]+)/u, '-$1'],
    [/หลังปี\s*([0-9]{4})/u, 'after:$1-01-01'],
    [/ก่อนปี\s*([0-9]{4})/u, 'before:$1-01-01']
  ],
  ko: [
    [/^(?:검색해(?:줘| 주세요)?|찾아줘)\s*/u, ''],
    [/([\w.-]+)\s*사이트에서/u, 'site:$1 '],
    [/([\p{L}\p{N}_-]+)\s*제외/u, '-$1'],
    [/([0-9]{4})년\s*이후/u, 'after:$1-01-01'],
    [/([0-9]{4})년\s*이전/u, 'before:$1-01-01']
  ],
  fr: [
    [/^(?:rechercher|cherche|trouve)\s+/iu, ''],
    [/\bsur\s+([\w.-]+\.[a-z]{2,})/iu, 'site:$1'],
    [/\bsans\s+([\p{L}\p{N}_-]+)/iu, '-$1'],
    [/\baprès\s+([0-9]{4})\b/iu, 'after:$1-01-01'],
    [/\bavant\s+([0-9]{4})\b/iu, 'before:$1-01-01']
  ],
  de: [
    [/^(?:suche nach|finde)\s+/iu, ''],
    [/\bauf\s+([\w.-]+\.[a-z]{2,})/iu, 'site:$1'],
    [/\bohne\s+([\p{L}\p{N}_-]+)/iu, '-$1'],
    [/\bnach\s+([0-9]{4})\b/iu, 'after:$1-01-01'],
    [/\bvor\s+([0-9]{4})\b/iu, 'before:$1-01-01']
  ]
};

const imageSearchConnectors = [
  'of', 'the', 'a', 'an', 'for', 'in', 'with', 'de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'pour',
  'von', 'für', 'mit', 'der', 'die', 'das', 'ein', 'eine', 'ของ', 'ใน', 'สำหรับ', '的', '之', 'の', '용', '의'
];

function getImageSearchQuery(value) {
  let query = value.trim();
  const terms = [...new Set(imageSearchTerms)].sort((left, right) => right.length - left.length);
  let foundImageTerm = false;

  for (const term of terms) {
    const expression = /^[a-z]+$/i.test(term)
      ? new RegExp(`(^|[^\\p{L}\\p{N}])${term}(?=$|[^\\p{L}\\p{N}])`, 'giu')
      : new RegExp(term, 'giu');
    query = query.replace(expression, (match, prefix = '') => {
      foundImageTerm = true;
      return prefix ? ' ' : '';
    });
  }

  if (!foundImageTerm) return null;
  query = query.replace(/^[\s:,-]+|[\s:,-]+$/g, '').replace(/\s+/g, ' ');
  let removedConnector = true;
  while (removedConnector) {
    removedConnector = false;
    for (const connector of imageSearchConnectors) {
      const expression = /^[a-zÀ-ÿ]+$/i.test(connector)
        ? new RegExp(`^${connector}(?=$|[^\\p{L}\\p{N}])\\s*`, 'iu')
        : new RegExp(`^${connector}\\s*`, 'u');
      const updatedQuery = query.replace(expression, '');
      if (updatedQuery !== query) {
        query = updatedQuery.trim();
        removedConnector = true;
        break;
      }
    }
  }
  return query.replace(/[の的]+$/u, '').trim();
}

function getImageSearchSourceLanguage(value, selectedLanguage) {
  if (/[\u0E00-\u0E7F]/u.test(value)) return 'th';
  if (/[\uAC00-\uD7AF]/u.test(value)) return 'ko';
  if (/[\u3040-\u30FF]/u.test(value) || /画像|イメージ|写真/u.test(value)) return 'ja';
  if (/图片|圖片|图像|圖像|照片/u.test(value)) return 'zh';
  if (/[\u3400-\u9FFF]/u.test(value)) return selectedLanguage === 'ja' ? 'ja' : 'zh';
  if (/\b(?:bild|bilder|von|für)\b/iu.test(value)) return 'de';
  if (/\b(?:de|du|des|pour|avec)\b/iu.test(value)) return 'fr';
  return selectedLanguage;
}

async function translateImageQuery(query, source) {
  if (source === 'en') return query;
  const response = await fetch('https://api.dodle.link/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: query, source })
  });
  if (!response.ok) throw new Error('Image search translation failed');
  const translated = await response.json();
  const englishQuery = translated.translated_text.trim();
  if (!englishQuery) throw new Error('Image search translation was empty');
  return englishQuery;
}

function interpretQuery(value, language = 'en', engine = 'google') {
  let query = value.trim();
  if (!query) return query;

  // drop conversational wrappers so the rest of the operators can match cleanly
  query = query.replace(/^(?:please\s+)?(?:can you\s+)?(?:search for|look up|find me|find|show me|tell me about)\s+/gi, '');
  query = query.replace(/\bexact phrase\s+(.+)$/i, (_, phrase) => `"${phrase.replace(/^["']|["']$/g, '')}"`);

  if (/["']/.test(query)) {
    return adaptQueryForEngine(query.replace(/\s+/g, ' ').trim(), engine);
  }

  for (const [pattern, replacement] of localizedQueryRules[language] || []) {
    query = query.replace(pattern, replacement);
  }

  if (/(?:^|\s)(?:site|filetype|after|before|define|intitle|inurl|intext):/i.test(query)) {
    return adaptQueryForEngine(query.replace(/\s+/g, ' ').trim(), engine);
  }

  query = query.replace(/\b(?:on|from|at)\s+([\w-]+(?:\.[\w-]+)+)\b/gi, 'site:$1');
  query = query.replace(/\bin (?:the )?title\s+(.+)$/gi, 'intitle:$1');
  query = query.replace(/\bin (?:the )?url\s+(.+)$/gi, 'inurl:$1');
  query = query.replace(/\bin (?:the )?text\s+(.+)$/gi, 'intext:$1');
  query = query.replace(/\b(pdf|docx?|xlsx?|pptx?|csv|txt)\s+(?:files?|documents?|format)\b/gi, (_, extension) => `filetype:${extension.toLowerCase()}`);
  query = query.replace(/\bas\s+(pdf|docx?|xlsx?|pptx?|csv|txt)\b/gi, (_, extension) => `filetype:${extension.toLowerCase()}`);
  query = query.replace(/(\s+)(pdf|docx?|xlsx?|pptx?|csv|txt)$/i, (match, separator, extension, offset) => {
    const precedingText = query.slice(0, offset);
    return /\b(?:meaning|definition)\s+of\s*$/i.test(precedingText) ? match : `${separator}filetype:${extension.toLowerCase()}`;
  });

  // support both bare years and full dates for after/before
  query = query.replace(/\bafter\s+(\d{4}-\d{2}-\d{2})\b/gi, 'after:$1');
  query = query.replace(/\bbefore\s+(\d{4}-\d{2}-\d{2})\b/gi, 'before:$1');
  query = query.replace(/\bafter\s+(\d{4})\b/gi, 'after:$1-01-01');
  query = query.replace(/\bbefore\s+(\d{4})\b/gi, 'before:$1-01-01');

  query = query.replace(/\b(?:without|excluding|except)\s+([\w-]+)\b/gi, '-$1');
  query = query.replace(/\bdefine\s+([\w\s]+)$/gi, 'define:$1');
  query = query.replace(/\s+or\s+/gi, ' OR ');

  return adaptQueryForEngine(query.replace(/\s+/g, ' ').trim(), engine);
}

function adaptQueryForEngine(query, engine) {
  const operators = searchEngineOperators[engine] || searchEngineOperators.google;
  const fallbacks = {
    after: 'after',
    before: 'before',
    inurl: 'in the URL',
    intext: 'in the text',
    define: 'define'
  };

  for (const operator of ['site', 'filetype', 'after', 'before', 'intitle', 'inurl', 'intext', 'define']) {
    const incompleteExpression = new RegExp(`(^|\\s)${operator}:(?=\\s|$)`, 'gi');
    query = query.replace(incompleteExpression, (match, separator) => {
      const syntax = operators[operator];
      return syntax ? `${separator}${syntax}:` : `${separator}${fallbacks[operator]}`;
    });

    const expression = new RegExp(`(^|\\s)${operator}:([^\\s]+)`, 'gi');
    query = query.replace(expression, (match, separator, value) => {
      const syntax = operators[operator];
      return syntax
        ? `${separator}${syntax}:${value}`
        : `${separator}${fallbacks[operator]} ${value}`;
    });
  }

  if (operators.exclude === 'NOT') {
    query = query.replace(/(^|\s)-(?=\S)/g, '$1NOT ');
  }

  return query.replace(/\s+/g, ' ').trim();
}

