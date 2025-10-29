import { createI18n } from 'vue-i18n'
import LangFr from '@/localization/fr';
import LangEn from '@/localization/en';
import {APP} from "@/constantes/index.js";

export const i18n = createI18n({
  legacy: false, 
  locale: APP.locale,
  fallbackLocale: "en",
  messages: {
    en: LangEn,
    fr: LangFr,
  },
});
