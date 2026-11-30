'use strict';

const dodleLanguages = ['en', 'ja', 'zh', 'th', 'ko', 'fr', 'de'];

// Stored choice wins; otherwise follow the system colour scheme, defaulting to dark.
window.dodlePrefersDark = function dodlePrefersDark() {
  let stored = null;
  try {
    stored = localStorage.getItem('dodle-theme');
  } catch {}
  if (stored === 'light') return false;
  if (stored === 'dark') return true;
  return !(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
};

// Stored choice wins; otherwise use the first supported browser language.
window.dodleLanguage = function dodleLanguage() {
  let stored = null;
  try {
    stored = localStorage.getItem('dodle-language');
  } catch {}
  if (dodleLanguages.includes(stored)) return stored;
  const browserLanguages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  const match = browserLanguages
    .map(language => String(language || '').slice(0, 2).toLowerCase())
    .find(language => dodleLanguages.includes(language));
  return match || 'en';
};

document.documentElement.classList.toggle('dark', window.dodlePrefersDark());

// Hide untranslated text until the page scripts have applied the language.
if (window.dodleLanguage() !== 'en') {
  document.documentElement.classList.add('i18n-pending');
  document.addEventListener('DOMContentLoaded', () => document.documentElement.classList.remove('i18n-pending'));
}
