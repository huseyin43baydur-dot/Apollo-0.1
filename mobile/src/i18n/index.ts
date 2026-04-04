import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import tr from './translations/tr';
import en from './translations/en';
import ar from './translations/ar';
import de from './translations/de';
import fr from './translations/fr';
import es from './translations/es';
import it from './translations/it';
import ja from './translations/ja';
import zh from './translations/zh';
import ko from './translations/ko';
import ru from './translations/ru';
import pt from './translations/pt';
import hi from './translations/hi';
import vi from './translations/vi';
import th from './translations/th';
import pl from './translations/pl';
import nl from './translations/nl';
import sv from './translations/sv';
import no from './translations/no';
import da from './translations/da';
import el from './translations/el';

export const SUPPORTED_LANGUAGES = {
  tr: { name: 'Türkçe', nativeName: 'Türkçe', flag: '🇹🇷', rtl: false },
  en: { name: 'English', nativeName: 'English', flag: '🇺🇸', rtl: false },
  ar: { name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', rtl: true },
  de: { name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', rtl: false },
  fr: { name: 'French', nativeName: 'Français', flag: '🇫🇷', rtl: false },
  es: { name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', rtl: false },
  it: { name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', rtl: false },
  ja: { name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', rtl: false },
  zh: { name: 'Chinese', nativeName: '中文', flag: '🇨🇳', rtl: false },
  ko: { name: 'Korean', nativeName: '한국어', flag: '🇰🇷', rtl: false },
  ru: { name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', rtl: false },
  pt: { name: 'Portuguese', nativeName: 'Português', flag: '🇧🇷', rtl: false },
  hi: { name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', rtl: false },
  vi: { name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳', rtl: false },
  th: { name: 'Thai', nativeName: 'ภาษาไทย', flag: '🇹🇭', rtl: false },
  pl: { name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', rtl: false },
  nl: { name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', rtl: false },
  sv: { name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪', rtl: false },
  no: { name: 'Norwegian', nativeName: 'Norsk', flag: '🇳🇴', rtl: false },
  da: { name: 'Danish', nativeName: 'Dansk', flag: '🇩🇰', rtl: false },
  el: { name: 'Greek', nativeName: 'Ελληνικά', flag: '🇬🇷', rtl: false },
};

export function initI18n(language = 'tr') {
  if (i18n.isInitialized) return;

  i18n
    .use(initReactI18next)
    .init({
      resources: {
        tr: { translation: tr },
        en: { translation: en },
        ar: { translation: ar },
        de: { translation: de },
        fr: { translation: fr },
        es: { translation: es },
        it: { translation: it },
        ja: { translation: ja },
        zh: { translation: zh },
        ko: { translation: ko },
        ru: { translation: ru },
        pt: { translation: pt },
        hi: { translation: hi },
        vi: { translation: vi },
        th: { translation: th },
        pl: { translation: pl },
        nl: { translation: nl },
        sv: { translation: sv },
        no: { translation: no },
        da: { translation: da },
        el: { translation: el },
      },
      lng: language,
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false,
      },
    });
}

export default i18n;
