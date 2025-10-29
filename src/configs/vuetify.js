import '@mdi/font/css/materialdesignicons.css'
import "vuetify/styles";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
import {APP} from "@/constantes/index.js";
import { en, fr } from 'vuetify/locale'

const theme = {
  dark: false,
  colors: {
      primary: "#607D8B",
      secondary: "#608b84",
      error: '#B00020',
      info: '#2196F3',
      success: '#4CAF50',
      warning: '#FB8C00',
  },
};

export const vuetify = createVuetify({
  components,
  directives,
  locale:{
    locale:APP.locale,
    fallback:'en',
    messages:{en,fr}
  },
  theme: {
    defaultTheme: "theme",
    themes:{
      theme
    }
  },
});
