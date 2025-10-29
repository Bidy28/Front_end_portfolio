<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import GoogleLogo from "@/assets/img/logo/google.png";
import MicrosoftLogo from "@/assets/img/logo/microsoft.png";
import InputError from "@/components/InputError/InputError.vue";
import { ROUTES , APP } from "@/constantes";
import { Post , setTokens , showMessage } from "../../http";
import dfc from "@/assets/img/logo/dfc.png";
import { googleTokenLogin } from "vue3-google-login";
import axios from "axios";
import { API } from "@/constantes/index.js";

const router = useRouter();

defineProps({
  canResetPassword: Boolean,
  status: String,
});

let visible = ref(false);
let loading = ref(false);
const size = 100;
let email = ref(""); 
let password = ref(""); 

const EmailRequired = (v) => {
  return !!v || "Email is required";
};

const PasswordRequired = (v) => {
  return !!v || "Password is required";
};
const submit = async () => {
  try {
    loading.value = true; 
    
    // Assurez-vous que l'URL est correcte
    const response = await Post({
      url: `/login`,
      data: {
        email: email.value,
        password: password.value,
      }
    });

    loading.value = false;

    if (response.status === 200) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("refresh_token", response.data.refresh_token);

      const permissions = response.data.permissions;

      if (permissions && permissions.length > 0) {
        localStorage.setItem("permissions", JSON.stringify(permissions));
      } else {
        console.warn("Aucune permission trouvée dans la réponse du serveur.");
      }

      if (response.data.profile_photo_url) {
        localStorage.setItem("profile_photo_url", response.data.profile_photo_url);
      }

      // Redirection vers la page d'accueil
      router.push("/");
    } else {
      console.error('Erreur lors de la connexion:', {
        status: response.status,
        data: response.data,
        headers: response.headers,
      });
    }
  } catch (error) {
    loading.value = false; 
    console.error('Erreur lors de la tentative de connexion:', error);
  }
};



const goToSignUp = () => {
  router.push(ROUTES.inscription.path);
};

const signProvider = () => { };



const loginGoogle=()=>{
  googleTokenLogin().then(callbackGoogle)
}

const callbackSSO = (provider,token)=>{
  axios.post( `${API.back_api}${API.authSSO}`,{
    provider:provider,
    credential:token
  }).then((response)=>{
    setTokens(response.data?.token,response.data?.refresh_token);
     const permissions = response.data.permissions;

      if (permissions && permissions.length > 0) {
        localStorage.setItem("permissions", JSON.stringify(permissions));
      } else {
        console.warn("Aucune permission trouvée dans la réponse du serveur.");
      }

      // Sauvegarde de l'URL de la photo de profil
      if (response.data.profile_photo_url) {
        localStorage.setItem(
          "profile_photo_url",
          response.data.profile_photo_url
        );
      }
      window.location.replace('/');
  }).catch((error)=>{
    // handleError(error)
    showMessage("Erreur lors de la connexion" , "error");
  }).finally(()=>{
  })  
}

const callbackGoogle =(response)=>{
  callbackSSO("google",response.access_token)
}
</script>

<template>
  <v-sheet class="pa-12 h-screen" :style="APP.main.style">
    <form @submit.prevent="
      submit()
      ">
      <v-card class="mx-auto pa-6 pb-3 my-10" style="margin: auto" elevation="2" border max-width="380" rounded="lg">
        <v-card-title class="text-md-h5 text-center">
          <v-avatar  :size="size" color="white" rounded="0" outline>
            <v-img  height="70" :src="dfc"></v-img>
          </v-avatar>
        </v-card-title>
        <inputError class="mt-2" />

        <v-text-field v-model="email" required type="email" color="primary" density="compact"
          prepend-inner-icon="mdi-email-outline" variant="outlined" label="E-mail" class="mt-1 block w-full" autofocus
          hide-details></v-text-field>

        <v-text-field v-model="password" required :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'"
          :type="visible ? 'text' : 'password'" density="compact" color="primary" prepend-inner-icon="mdi-lock"
          variant="outlined" @click:append-inner="visible = !visible" :rules="[PasswordRequired]"
          class="mt-1 block w-full" :label="$t('login.password')"></v-text-field>

        <v-btn block type="submit" theme="dark" class="mb-2 bg-blue-grey" size="large" variant="tonal"
          :loading="loading" prepend-icon="mdi-connection" density="comfortable">
          <span class="text-subtitle-1">{{ $t("login.log") }}</span>
        </v-btn>

        <v-card-text class="text-center px-auto py-0">Or with</v-card-text>

        <v-card-actions class="d-flex flex-column px-0">
          <v-btn density="default" variant="outlined" class="text-caption w-100 mx-auto mb-5"
            style="background-color: #eceff1" color="primary" block @click="loginGoogle">
            <template v-slot:prepend>
              <v-avatar :image="GoogleLogo" class="float-left ml-n16 w-10" size="20"></v-avatar>
            </template>
            <span style="color: rgb(27 26 26)">Sign in with Google</span>
          </v-btn>
          <!-- <v-btn density="default" variant="outlined" @click="signProvider('microsoft')"
            class="text-caption w-100 mx-auto" style="background-color: #eceff1" color="primary" block>
            <template v-slot:prepend>
              <v-avatar :image="MicrosoftLogo" rounded="0" class="float-left ml-n15 w-10" size="18"></v-avatar>
            </template>
            <span style="color: rgb(27 26 26)">Sign in with Microsoft</span>
          </v-btn> -->
        </v-card-actions>
      </v-card>
    </form>
  </v-sheet>
</template>
