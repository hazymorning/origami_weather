import he from './translations/he.json';

const TRANSLATIONS = Object.freeze({ he });

const lookup = (hass, key) => {
    const table = TRANSLATIONS[String((hass && hass.language) || 'en').split('-')[0]];
    return table && Object.hasOwn(table, key) ? table[key] : String(key).split('|')[0];
};

export const localize = (hass, key, vars) => lookup(hass, key).replace(/\{(\w+)\}/g, (m, name) => vars && name in vars ? vars[name] : m);

export const localizeTemplate = (hass, key, vars) => lookup(hass, key).split(/\{(\w+)\}/).map((part, i) => i % 2 ? vars[part] : part);
