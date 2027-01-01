'use strict';

const AxeBuilder = require('@axe-core/playwright').default;
const { test, expect } = require('@playwright/test');

test.use({ colorScheme: 'dark' });

test.beforeEach(async ({ page }) => {
  await page.goto('/index.html');
});

test.describe('first visit with a light system theme', () => {
  test.use({ colorScheme: 'light' });

  test('follows the system colour scheme until the user chooses', async ({ page }) => {
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    expect(await page.evaluate(() => localStorage.getItem('dodle-theme'))).toBeNull();
    await page.getByRole('button', { name: 'Switch to dark mode' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });
});

test.describe('first visit with a French browser', () => {
  test.use({ locale: 'fr-FR' });

  test('uses the browser language without saving it', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.getByRole('button', { name: 'Rechercher', exact: true })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('dodle-language'))).toBeNull();
  });
});

test('search field is focused on desktop and supports / and Escape', async ({ page }) => {
  const input = page.locator('#search-input');
  await expect(input).toBeFocused();
  await input.fill('climate');
  await input.press('Escape');
  await expect(input).toHaveValue('');
  await page.locator('.theme-toggle').focus();
  await page.keyboard.press('/');
  await expect(input).toBeFocused();
});

test('search settings change the destination and tab behaviour', async ({ page }) => {
  await page.locator('.search-settings summary').click();
  await page.locator('#search-engine').click();
  await page.locator('.engine-menu [data-engine="duckduckgo"]').hover();
  const touchingRadii = await page.locator('.engine-menu [data-engine="google"]').evaluate(element => {
    const style = getComputedStyle(element);
    return [style.borderBottomLeftRadius, style.borderBottomRightRadius];
  });
  const hoveredRadii = await page.locator('.engine-menu [data-engine="duckduckgo"]').evaluate(element => {
    const style = getComputedStyle(element);
    return [style.borderTopLeftRadius, style.borderTopRightRadius];
  });
  expect(touchingRadii).toEqual(['0px', '0px']);
  expect(hoveredRadii).toEqual(['0px', '0px']);
  await page.getByRole('option', { name: 'DuckDuckGo' }).click();
  await expect(page.locator('#search-engine')).toHaveAccessibleName('Search engine DuckDuckGo');
  await expect(page.locator('#search-engine-summary')).toHaveText('DuckDuckGo');
  await page.locator('#search-new-tab').uncheck();
  await page.reload();
  await expect(page.locator('[data-engine="duckduckgo"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#search-engine-summary')).toHaveText('DuckDuckGo');
  const form = await page.locator('#search-form').evaluate(element => ({
    action: element.action,
    hasTarget: element.hasAttribute('target')
  }));
  expect(form).toEqual({ action: 'https://duckduckgo.com/', hasTarget: false });
});

test('search preview adapts filters to the selected engine', async ({ page }) => {
  const input = page.locator('#search-input');
  const preview = page.locator('.search-preview');
  await input.fill('climate in the text accessibility');
  await expect(preview).toHaveText('Searching: climate intext:accessibility');

  await page.locator('.search-settings summary').click();
  await page.locator('#search-engine').click();
  await page.getByRole('option', { name: 'Brave Search' }).click();
  await expect(preview).toHaveText('Searching: climate inbody:accessibility');

  await page.locator('#search-engine').click();
  await page.getByRole('option', { name: 'Bing' }).click();
  await expect(preview).toHaveText('Searching: climate inbody:accessibility');
  await input.fill('inurl:');
  await expect(preview).toHaveText('Searching: in the URL');
  await expect(page.getByRole('button', { name: 'Search', exact: true })).toBeEnabled();

  await page.locator('#search-engine').click();
  await page.getByRole('option', { name: 'DuckDuckGo' }).click();
  await expect(preview).toBeHidden();
  await expect(page.getByRole('button', { name: 'Search', exact: true })).toBeDisabled();
});

test('recent searches are opt-in and can be cleared', async ({ page }) => {
  await page.locator('#search-form').evaluate(form => {
    form.addEventListener('submit', event => event.preventDefault());
  });
  await page.locator('#search-input').fill('before opt-in');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  expect(await page.evaluate(() => localStorage.getItem('dodle-history'))).toBeNull();

  await page.locator('.search-settings summary').click();
  await page.locator('#search-history-toggle').check();
  await page.locator('#search-input').fill('climate');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.locator('#search-history option')).toHaveCount(1);
  await page.getByRole('button', { name: 'Clear recent searches' }).click();
  await expect(page.locator('#search-history option')).toHaveCount(0);
  await expect(page.locator('.search-status')).toHaveText('Recent searches cleared.');
});

test('stored recent searches remain clearable when history is disabled', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('dodle-history', JSON.stringify(['climate'])));
  await page.reload();
  await page.locator('.search-settings summary').click();
  await expect(page.locator('.history-clear')).toBeVisible();
  await page.getByRole('button', { name: 'Clear recent searches' }).click();
  await expect(page.locator('.history-clear')).toBeHidden();
});

test('previews the interpreted query and blocks incomplete operators', async ({ page }) => {
  const input = page.locator('#search-input');
  const search = page.getByRole('button', { name: 'Search', exact: true });
  await expect(page.locator('.operator-help')).toHaveCount(0);
  await input.fill('The tools and methods used in Street Art');
  await expect(page.locator('.search-preview')).toBeHidden();

  await input.fill('research pdf');
  await expect(page.locator('.search-preview')).toHaveText('Searching: research filetype:pdf');
  await expect(input).toHaveValue('research pdf');

  await input.fill('climate in the title research');
  await expect(page.locator('.search-preview')).toHaveText('Searching: climate intitle:research');

  await input.fill('climate report as pdf');
  await expect(page.locator('.search-preview')).toHaveText('Searching: climate report filetype:pdf');
  await expect(search).toBeEnabled();
  const formBounds = await page.locator('#search-form').boundingBox();
  const actionsBounds = await page.locator('.search-actions').boundingBox();
  expect(actionsBounds.y - (formBounds.y + formBounds.height)).toBeLessThan(60);

  await input.fill('site:');
  await expect(page.locator('.search-status')).toHaveText('Add a value after the operator before searching.');
  await expect(search).toBeDisabled();
  await input.fill('before opt-in');
  await expect(search).toBeEnabled();
  await input.fill('site:');
  await input.press('Enter');
  await expect(search).toBeDisabled();
});

test('secondary pages share the theme toggle and navigation', async ({ page }) => {
  await page.goto('/about.html');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await expect(page.locator('footer').getByRole('link', { name: 'Blog' })).toBeVisible();
});

test('Match is a header button and a plain footer link', async ({ page }) => {
  for (const path of ['/index.html', '/about.html', '/privacy.html', '/blog/', '/blog/traditional-snacks/', '/ideas/']) {
    await page.goto(path);
    const headerLink = page.locator('header').getByRole('link', { name: 'Match' });
    const footerLink = page.locator('footer').getByRole('link', { name: 'Match' });
    expect(await headerLink.evaluate(link => new URL(link.href).origin)).toBe('https://match.dodle.link');
    expect(await headerLink.evaluate(link => new URL(link.href).searchParams.get('lang'))).toBe('en');
    await expect(headerLink).toBeVisible();
    await expect(headerLink).toHaveCSS('border-radius', '6px');
    expect(await footerLink.evaluate(link => new URL(link.href).origin)).toBe('https://match.dodle.link');
    expect(await footerLink.evaluate(link => new URL(link.href).searchParams.get('lang'))).toBe('en');
    await expect(footerLink).toBeVisible();
    await expect(footerLink).not.toHaveCSS('border-radius', '6px');
  }
});

test('Match links are translated with the selected language', async ({ page }) => {
  const labels = {
    en: 'Match', ja: '出会い', zh: '配对', th: 'จับคู่', ko: '매치', fr: 'Rencontres', de: 'Kennenlernen'
  };

  for (const [language, label] of Object.entries(labels)) {
    await page.goto('/index.html');
    await page.locator('.language-toggle').click();
    await page.locator(`.language-menu [data-language="${language}"]`).click();
    await expect(page.locator('header .match-link')).toHaveText(label);
    await expect(page.locator('footer').getByRole('link', { name: label })).toBeVisible();
    await expect(page.locator('header .match-link')).toHaveAttribute('href', `https://match.dodle.link/?lang=${language}`);
    await expect(page.locator('footer').getByRole('link', { name: label })).toHaveAttribute('href', `https://match.dodle.link/?lang=${language}`);

    await page.goto('/about.html');
    await expect(page.locator('header .match-link')).toHaveText(label);
    await expect(page.locator('footer').getByRole('link', { name: label })).toBeVisible();
    await expect(page.locator('header .match-link')).toHaveAttribute('href', `https://match.dodle.link/?lang=${language}`);
    await expect(page.locator('footer').getByRole('link', { name: label })).toHaveAttribute('href', `https://match.dodle.link/?lang=${language}`);
  }
});

test('legacy Match URLs redirect to the new host', async ({ page }) => {
  await page.route('https://match.dodle.link/**', route => route.fulfill({ body: 'Match' }));
  await page.goto('/match/index.html');
  await expect(page).toHaveURL('https://match.dodle.link/');

  await page.goto('/match/privacy.html');
  await expect(page).toHaveURL('https://match.dodle.link/privacy.html');
});

test('the 404 page links back to search', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to search' })).toHaveAttribute('href', '/');
});

test('search opens an isolated tab with the interpreted query', async ({ page }) => {
  await page.locator('#search-form').evaluate(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      window.submittedSearch = {
        action: form.action,
        target: form.target,
        rel: form.rel,
        query: form.elements.q.value
      };
    });
  });
  await page.locator('#search-input').fill('research pdf');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const submission = await page.evaluate(() => window.submittedSearch);
  expect(submission).toEqual({
    action: 'https://www.google.com/search',
    target: '_blank',
    rel: 'noopener noreferrer',
    query: 'research filetype:pdf'
  });
});

test('search submits the visible query without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await context.route('https://www.google.com/search**', route => route.fulfill({ body: 'Search results' }));
  await page.goto('/index.html');
  await page.locator('#search-input').fill('climate report');
  const [results] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('button', { name: 'Search', exact: true }).click()
  ]);
  await results.waitForLoadState();
  expect(new URL(results.url()).searchParams.get('q')).toBe('climate report');
  await context.close();
});

test('consecutive searches and curiosity prompts remain available', async ({ page }) => {
  await page.locator('#search-form').evaluate(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      window.searchCount = (window.searchCount || 0) + 1;
    });
  });
  await page.locator('#search-input').fill('climate');
  const search = page.getByRole('button', { name: 'Search', exact: true });
  await search.click();
  await search.click();
  expect(await page.evaluate(() => window.searchCount)).toBe(2);
  await page.getByRole('button', { name: "I'm Feeling Curious" }).click();
  await expect(page.locator('.search-status')).toBeEmpty();
  await expect(page.locator('.shortcut-hint')).toHaveCount(0);
  await page.getByRole('button', { name: 'Try another' }).click();
});

test('theme and language preferences survive reloads', async ({ page }) => {
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Choose language' }).click();
  await page.getByRole('option', { name: 'Français' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.getByRole('button', { name: 'Rechercher', exact: true })).toBeVisible();

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('html')).not.toHaveClass(/dark/);
});

test('selected Thai language is preserved when navigating to About', async ({ page }) => {
  await page.locator('.language-toggle').click();
  await page.locator('[data-language="th"]').click();
  await page.getByRole('link', { name: 'เกี่ยวกับ' }).click();

  await expect(page).toHaveURL(/about\.html$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'th');
  await expect(page.locator('main h1')).toHaveText('เกี่ยวกับ Dodle');
  await expect(page.locator('.language-toggle')).toHaveText('ไทย');
});

test('every supported language updates the search controls', async ({ page }) => {
  const locales = [
    ['en', 'Search'], ['ja', '検索'], ['zh', '搜索'], ['th', 'ค้นหา'],
    ['ko', '검색'], ['fr', 'Rechercher'], ['de', 'Suchen']
  ];

  for (const [language, buttonLabel] of locales) {
    await page.locator('.language-toggle').click();
    await page.locator(`[data-language="${language}"]`).click();
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.locator('#search-input')).toHaveAttribute('placeholder', /.+/);
    await expect(page.locator('.search-button')).toHaveText(buttonLabel);
  }
});

for (const path of ['/index.html', '/about.html', '/privacy.html']) {
  test(`translations are complete: ${path}`, async ({ page }) => {
    const locales = ['en', 'ja', 'zh', 'th', 'ko', 'fr', 'de'];
    for (const language of locales) {
      await page.goto(path);
      await page.evaluate(() => localStorage.removeItem('dodle-language'));
      await page.reload();
      const englishTitle = await page.title();
      const englishHeading = await page.locator('main h1').textContent();
      if (language !== 'en') {
        await page.locator('.language-toggle').click();
        await page.locator(`[data-language="${language}"]`).click();
        await expect(page).not.toHaveTitle(englishTitle);
        if (path !== '/index.html') {
          await expect(page.locator('main h1')).not.toHaveText(englishHeading);
        }
      }
      const missing = await page.locator('[data-i18n]').evaluateAll(elements =>
        elements.filter(element => {
          const text = element.textContent.trim();
          return !text || text === 'undefined' || text === element.dataset.i18n;
        }).map(element => element.dataset.i18n)
      );
      expect(missing, `${path} (${language})`).toEqual([]);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
      const canonical = new URL(await page.locator('link[rel="canonical"]').getAttribute('href'));
      expect(canonical.pathname).toBe(path === '/index.html' ? '/' : path);
    }
  });
}

test('language menu supports keyboard selection in the browser', async ({ page }) => {
  const toggle = page.locator('.language-toggle');
  await toggle.focus();
  await toggle.press('ArrowDown');
  await expect(page.locator('[data-language="en"]')).toBeFocused();
  await page.locator('#language-menu').press('End');
  await expect(page.locator('[data-language="de"]')).toBeFocused();
  await page.locator('#language-menu').press('Escape');
  await expect(toggle).toBeFocused();
  await expect(page.locator('#language-menu')).toBeHidden();
});

test('curiosity prompts are editable and highlighted', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const curiousButton = page.getByRole('button', { name: "I'm Feeling Curious" });
  await curiousButton.click();
  await expect(page.locator('#search-input')).not.toHaveValue('');
  await expect(page.locator('#search-input')).toBeFocused();
  await expect(page.locator('.search-form')).toHaveCSS('border-top-color', 'rgb(120, 81, 169)');
  await expect(page.locator('.search-form')).toHaveCSS('outline-style', 'none');
  await expect(page.getByRole('button', { name: 'Try another' })).toBeVisible();
});

test('mobile layout has no horizontal page overflow', async ({ page }) => {
  for (const width of [320, 375, 768]) {
    await page.setViewportSize({ width, height: 812 });
    await page.reload();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth
    }));
    expect(dimensions.content, `viewport width ${width}`).toBeLessThanOrEqual(dimensions.viewport);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.reload();
  const input = page.locator('#search-input');
  const query = 'A long search query to test mobile clipping';
  await input.fill(query);
  await expect(input).toHaveJSProperty('tagName', 'TEXTAREA');
  await expect(input).toHaveJSProperty('value', query);
  await expect(input).toHaveJSProperty('scrollHeight', await input.evaluate(element => element.clientHeight));
});

test('mobile search textarea wraps and submits on Enter', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  await page.reload();
  const input = page.locator('#search-input');
  await input.fill('A search query that wraps across multiple lines on a phone');
  await expect(input).toHaveJSProperty('tagName', 'TEXTAREA');
  expect((await input.boundingBox()).height).toBeGreaterThan(34);
  await input.press('Shift+Enter');
  await expect(input).toHaveValue(/\n/);
  await page.locator('#search-form').evaluate(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      form.dataset.submitted = 'true';
    }, { once: true });
  });
  await input.press('Enter');
  await expect(page.locator('#search-form')).toHaveAttribute('data-submitted', 'true');
});

test('image search happens only from the Images button', async ({ page, context }) => {
  await context.route('https://same.energy/**', route => route.fulfill({ body: 'Images' }));
  await page.locator('#search-input').fill('docker image');
  await expect(page.locator('.search-preview')).toBeHidden();
  const [results] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('button', { name: 'Images', exact: true }).click()
  ]);
  await results.waitForURL('https://same.energy/**');
  expect(new URL(results.url()).searchParams.get('q')).toBe('docker image');
});

test('Search as typed skips query rewriting once', async ({ page }) => {
  await page.locator('#search-form').evaluate(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      window.submittedQuery = form.elements.q.value;
    });
  });
  await page.locator('#search-input').fill('research pdf');
  await page.getByRole('button', { name: 'Search as typed' }).click();
  expect(await page.evaluate(() => window.submittedQuery)).toBe('research pdf');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  expect(await page.evaluate(() => window.submittedQuery)).toBe('research filetype:pdf');
});

test('small screens list recent searches', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  await page.evaluate(() => {
    localStorage.setItem('dodle-history-on', 'on');
    localStorage.setItem('dodle-history', JSON.stringify(['climate report', 'street art']));
  });
  await page.reload();
  const input = page.locator('#search-input');
  await input.fill('clim');
  await expect(page.getByRole('button', { name: 'street art' })).toHaveCount(0);
  await page.getByRole('button', { name: 'climate report' }).click();
  await expect(input).toHaveValue('climate report');
});

test('reduced motion disables decorative animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const duration = await page.locator('#page-title').evaluate(element =>
    getComputedStyle(element).animationDuration
  );
  expect(duration.split(',').every(value => parseFloat(value) <= 0.001)).toBe(true);
});

test('Noe recovers from corrupt storage and round-trips valid models', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('dodle-ai-model', 'not-a-model'));
  await page.reload();
  await page.getByRole('checkbox', { name: 'Noe' }).check();
  const result = await page.evaluate(() => {
    const agent = new window.noeAI();
    const exported = agent.exportModel();
    const imported = window.noeAI.importModel(exported);
    let invalidModelRejected = false;
    try {
      window.noeAI.importModel(new ArrayBuffer(16));
    } catch {
      invalidModelRejected = true;
    }
    return {
      state: window.noeEnergy.aiState,
      sourceState: agent.getState(),
      importedState: imported.getState(),
      invalidModelRejected,
      storedModel: localStorage.getItem('dodle-ai-model')
    };
  });

  expect(result.state.energy).toBeGreaterThanOrEqual(0);
  expect(result.state.energy).toBeLessThanOrEqual(100);
  expect(result.importedState.energy).toBe(result.sourceState.energy);
  expect(result.invalidModelRejected).toBe(true);
  expect(result.storedModel).not.toBe('not-a-model');
});

test('Noe keeps bounded memory and state during repeated activity', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const agent = new window.noeAI();
    for (let index = 0; index < 250; index++) {
      await agent.step({ type: 'user_input', value: `activity ${index}` });
    }
    const state = agent.getState();
    return {
      memoryLength: agent.getMemory().length,
      stateValues: [state.energy, state.curiosity, state.confidence, state.stability]
    };
  });
  expect(result.memoryLength).toBeLessThanOrEqual(200);
  expect(result.stateValues.every(value => value >= 0 && value <= 100)).toBe(true);
});

test('Noe coalesces rapid mouse movement into one step per frame', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'Noe' }).check();
  const steps = await page.evaluate(async () => {
    let count = 0;
    window.noeAI.prototype.step = () => {
      count++;
      return Promise.resolve();
    };
    for (let index = 0; index < 30; index++) {
      window.dispatchEvent(new MouseEvent('mousemove', { clientX: index, clientY: index }));
    }
    await new Promise(resolve => requestAnimationFrame(resolve));
    return count;
  });
  expect(steps).toBe(1);
});

test('Noe is disabled by default and persists when enabled or disabled', async ({ page }) => {
  const toggle = page.getByRole('checkbox', { name: 'Noe' });
  await expect(toggle).not.toBeChecked();
  await expect(page.locator('#conscious-pixel')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('dodle-ai-model'))).toBeNull();
  await toggle.check();
  await expect(page.locator('#conscious-pixel')).toHaveCount(1);
  expect(await page.evaluate(() => localStorage.getItem('dodle-ai-model'))).not.toBeNull();
  await page.reload();
  await expect(toggle).toBeChecked();
  await toggle.uncheck();
  await expect(page.locator('#conscious-pixel')).toHaveCount(0);
  const savedModel = await page.evaluate(() => localStorage.getItem('dodle-ai-model'));
  expect(savedModel).not.toBeNull();
  await page.reload();
  await expect(toggle).not.toBeChecked();
  await expect(page.locator('#conscious-pixel')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('dodle-ai-model'))).toBe(savedModel);
  const steps = await page.evaluate(async () => {
    let count = 0;
    window.noeAI.prototype.step = () => { count++; return Promise.resolve(); };
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 10, clientY: 10 }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    await new Promise(resolve => requestAnimationFrame(resolve));
    return count;
  });
  expect(steps).toBe(0);
  await toggle.check();
  await expect(page.locator('#conscious-pixel')).toHaveCount(1);
  await page.reload();
  await expect(toggle).toBeChecked();
});

test('privacy page loads without third-party requests', async ({ page }) => {
  const externalRequests = [];
  const requests = [];
  page.on('request', request => {
    requests.push(request.url());
    if (new URL(request.url()).origin !== new URL(page.url()).origin) {
      externalRequests.push(request.url());
    }
  });
  await page.goto('/index.html');
  await expect(page.getByRole('heading', { name: 'dodle' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const initialRequests = requests.length;
  await page.mouse.move(160, 240);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(100);
  expect(requests).toHaveLength(initialRequests);
  await page.goto('/privacy.html');
  await expect(page.getByRole('heading', { name: 'Privacy' })).toBeVisible();
  expect(externalRequests).toEqual([]);
});

test('homepage remains usable when browser storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: false,
      get() { throw new DOMException('Storage disabled', 'SecurityError'); }
    });
  });
  await page.goto('/index.html');
  await expect(page.getByRole('heading', { name: 'dodle' })).toBeVisible();
  await expect(page.locator('#search-input')).toBeVisible();
});

test('Ideas shows recent saved topics when Wikimedia is unavailable', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('dodle-ideas-editions-v1', JSON.stringify({
    savedAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
    statusDate: '2026-12-01T00:00:00.000Z',
    editionResults: { en: [{ article: 'Cached_Test_Page', rank: 1, views: 42, code: 'en' }] }
  })));
  await page.route('https://wikimedia.org/**', route => route.abort());
  await page.goto('/ideas/index.html');

  await expect(page.locator('#trends-status')).toContainText('Could not refresh. Showing saved topics');
  await expect(page.getByRole('link', { name: 'Cached Test Page', exact: true })).toBeVisible();
  await expect(page.locator('#trends-retry')).toBeVisible();
});

test('Node explains room access and reports unavailable sync libraries', async ({ page }) => {
  await page.route('https://esm.sh/**', route => route.abort());
  await page.goto('/node/index.html');

  await expect(page.locator('.safety-notice')).toContainText('This room has no access control');
  await expect(page.locator('.safety-notice')).toContainText('A room name is not a password');
  await expect(page.locator('.safety-notice')).toContainText('Data is also stored on this device');
  await expect(page.locator('#status')).toContainText('Could not load the sync libraries');
  await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
});

test.describe('service worker offline behavior', () => {
  test.use({ serviceWorkers: 'allow' });

  test('serves its cached homepage offline', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Service worker offline behavior is checked in Chromium only.');
    await page.evaluate(async () => navigator.serviceWorker.ready);
    await page.reload();
    await page.evaluate(async () => {
      if (!navigator.serviceWorker.controller) {
        await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
      }
    });
    await expect.poll(() => page.evaluate(() => caches.keys())).toContain('dodle-v1.4.0');

    await page.context().setOffline(true);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'dodle' })).toBeVisible();
    const state = await page.evaluate(() => {
      localStorage.removeItem('dodle-ai-model');
      window.noeActivity.setEnabled(true);
      return window.noeSelf.getState();
    });
    expect(state.energy).toBe(72);
    expect(state.curiosity).toBe(50);
  });
});

for (const path of [
  '/index.html', '/privacy.html', '/about.html', '/ideas/index.html',
  '/blog/index.html', '/blog/traditional-snacks/index.html', '/node/index.html'
]) {
  for (const colorScheme of ['light', 'dark']) {
    test(`accessibility scan: ${path} (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      if (path === '/ideas/index.html') {
        await page.route('https://wikimedia.org/**', route => route.abort());
      }
      if (path === '/node/index.html') {
        await page.route('https://esm.sh/**', route => route.abort());
      }
      await page.goto(path);
      if (path === '/ideas/index.html') {
        await expect(page.locator('#trends-status')).toContainText('Could not load pageview data');
      }
      if (path === '/node/index.html') {
        await expect(page.locator('#status')).toContainText('Could not load the sync libraries');
      }
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
}