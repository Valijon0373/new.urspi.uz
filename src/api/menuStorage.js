/**
 * Pure localization and in-memory event helpers for Site Menus.
 * All menu data is stored and fetched exclusively from the backend API.
 */

const MENU_UPDATED_EVENT = 'urspi-menus-updated';

/**
 * Converts Uzbek Latin text with G‘->Ğ, O‘->Ö, Sh->Ş, Ch->Ç
 */
export function toUzbekLatin(str) {
  if (!str || typeof str !== 'string') return str;
  return str
    .replace(/G['‘’ʼʻ`]/g, 'Ğ')
    .replace(/g['‘’ʼʻ`]/g, 'ğ')
    .replace(/O['‘’ʼʻ`]/g, 'Ö')
    .replace(/o['‘’ʼʻ`]/g, 'ö')
    .replace(/SH|Sh/g, 'Ş')
    .replace(/sh/g, 'ş')
    .replace(/CH|Ch/g, 'Ç')
    .replace(/ch/g, 'ç');
}

/**
 * Localization helper for multilingual API records
 */
export function getLocalizedField(item, baseField = 'name', lang = 'uz') {
  if (!item) return '';
  const l = String(lang || 'uz').split('-')[0].toLowerCase();
  if (l === 'ru' && item[`${baseField}Ru`]) return item[`${baseField}Ru`];
  if (l === 'en' && item[`${baseField}En`]) return item[`${baseField}En`];
  const val = item[`${baseField}Uz`] || item[baseField] || '';
  return l === 'uz' ? toUzbekLatin(val) : val;
}

/**
 * Notifies mounted components (Navbar, Menu pages) to re-fetch menu data from the API
 */
export function notifyMenuHierarchyChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MENU_UPDATED_EVENT));
  }
}

/**
 * Subscribes to in-app menu update notifications
 */
export function onMenuHierarchyChange(callback) {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(MENU_UPDATED_EVENT, handler);
  return () => {
    window.removeEventListener(MENU_UPDATED_EVENT, handler);
  };
}
