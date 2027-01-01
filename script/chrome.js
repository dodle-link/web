'use strict';

// Shared chrome for secondary pages: theme toggle, extra footer links and the 404 page text.
(function initSiteChrome() {
  const labels = {
    en: { themeDark: 'Switch to dark mode', themeLight: 'Switch to light mode', about: 'About', blog: 'Blog', match: 'Match', notFoundTitle: 'Page not found', notFoundBody: 'The page you are looking for does not exist or has moved.', backToSearch: 'Back to search' },
    ja: { themeDark: 'ダークモードに切り替え', themeLight: 'ライトモードに切り替え', about: '概要', blog: 'ブログ', match: '出会い', notFoundTitle: 'ページが見つかりません', notFoundBody: 'お探しのページは存在しないか、移動した可能性があります。', backToSearch: '検索に戻る' },
    zh: { themeDark: '切换到深色模式', themeLight: '切换到浅色模式', about: '关于', blog: '博客', match: '配对', notFoundTitle: '找不到页面', notFoundBody: '您要找的页面不存在或已被移动。', backToSearch: '返回搜索' },
    th: { themeDark: 'เปลี่ยนเป็นโหมดมืด', themeLight: 'เปลี่ยนเป็นโหมดสว่าง', about: 'เกี่ยวกับ', blog: 'บล็อก', match: 'จับคู่', notFoundTitle: 'ไม่พบหน้านี้', notFoundBody: 'ไม่มีหน้าที่คุณกำลังมองหา หรือหน้านั้นถูกย้ายไปแล้ว', backToSearch: 'กลับไปหน้าค้นหา' },
    ko: { themeDark: '다크 모드로 전환', themeLight: '라이트 모드로 전환', about: '소개', blog: '블로그', match: '매치', notFoundTitle: '페이지를 찾을 수 없습니다', notFoundBody: '찾으시는 페이지가 없거나 이동되었습니다.', backToSearch: '검색으로 돌아가기' },
    fr: { themeDark: 'Passer au mode sombre', themeLight: 'Passer au mode clair', about: 'À propos', blog: 'Blog', match: 'Rencontres', notFoundTitle: 'Page introuvable', notFoundBody: 'La page que vous cherchez n’existe pas ou a été déplacée.', backToSearch: 'Retour à la recherche' },
    de: { themeDark: 'Dunklen Modus aktivieren', themeLight: 'Hellen Modus aktivieren', about: 'Über uns', blog: 'Blog', match: 'Kennenlernen', notFoundTitle: 'Seite nicht gefunden', notFoundBody: 'Die gesuchte Seite existiert nicht oder wurde verschoben.', backToSearch: 'Zurück zur Suche' }
  };

  const root = document.documentElement;
  const themeToggle = document.querySelector('.theme-toggle[data-chrome-theme]');

  function currentLabels() {
    return labels[root.lang] || labels.en;
  }

  function updateMatchLinks() {
    document.querySelectorAll('a[href^="https://match.dodle.link/"]').forEach(element => {
      const url = new URL(element.href);
      url.searchParams.set('lang', root.lang);
      element.href = url.toString();
    });
  }

  function render() {
    const text = currentLabels();
    updateMatchLinks();
    document.querySelectorAll('[data-chrome-label]').forEach(element => {
      element.textContent = text[element.dataset.chromeLabel];
    });
    if (document.body.hasAttribute('data-chrome-title')) document.title = `${text.notFoundTitle} - dodle`;
    if (themeToggle) {
      const isDark = root.classList.contains('dark');
      const label = isDark ? text.themeLight : text.themeDark;
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', label);
      themeToggle.title = label;
    }
  }

  if (document.body.hasAttribute('data-chrome-detect-language')) root.lang = window.dodleLanguage();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = !root.classList.contains('dark');
      root.classList.toggle('dark', isDark);
      document.body.classList.toggle('dark', isDark);
      try {
        localStorage.setItem('dodle-theme', isDark ? 'dark' : 'light');
      } catch {}
      render();
    });
  }

  new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ['lang'] });
  render();
}());
