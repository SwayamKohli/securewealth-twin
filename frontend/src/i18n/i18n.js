import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import en from './languages/en.json';
import hi from './languages/hi.json';

const resources = {
  en: {
    translation: en
  },
  hi: {
    translation: hi
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already escapes values
    }
  });

export default i18n;