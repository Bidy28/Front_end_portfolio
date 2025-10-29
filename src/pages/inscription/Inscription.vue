<template>
  <v-sheet class="pa-12 h-screen" style="background-color: #f5f5f5">
    <form @submit.prevent="submit">
      <v-card
        class="mx-auto pa-6 pb-3 my-10"
        elevation="2"
        max-width="400"
        rounded="lg"
      >
        <v-card-title class="text-md-h5 text-center">S'inscrire</v-card-title>


        <v-text-field
          v-model="name"
          required
          color="primary"
          label="Nom"
          class="mt-2"
          prepend-inner-icon="mdi-account"
          variant="outlined"
        ></v-text-field>

        <v-text-field
          v-model="email"
          required
          type="email"
          color="primary"
          label="E-mail"
          class="mt-2"
          prepend-inner-icon="mdi-email-outline"
          variant="outlined"
        ></v-text-field>

        <v-text-field
          v-model="password"
          required
          :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'"
          :type="visible ? 'text' : 'password'"
          color="primary"
          label="Mot de passe"
          class="mt-2"
          prepend-inner-icon="mdi-lock"
          @click:append-inner="visible = !visible"
          variant="outlined"
        ></v-text-field>

        <v-btn
          block
          type="submit"
          color="primary"
          class="mt-4"
          :loading="loading"
        >
          Créer un compte
        </v-btn>
      </v-card>
    </form>
  </v-sheet>
</template>

<script setup>
import { ref } from 'vue';
import { Post } from '../../http'; 
import { useRouter } from "vue-router";

const router = useRouter();
let loading = ref(false);
let name = ref('');
let email = ref('');
let password = ref('');
let visible = ref(false);
let successMessage = ref('');

const submit = async () => {
  loading.value = true;
  successMessage.value = ''; 
  try {
    const registerResponse = await Post({
      url: `/register`,
      data: {
        name: name.value,
        email: email.value,
        password: password.value,
      },
    });

    if (registerResponse.status === 200) { 
      successMessage.value = "Inscription réussie ! Connexion en cours..."; 
      console.log("Inscription réussie :", registerResponse.data);

      const loginResponse = await Post({
        url: `/login`,  
        data: {
          email: email.value,
          password: password.value,
        },
      });

      // Étape 3 : Vérification de la réussite du login
      if (loginResponse.status === 200) {
        // Stocker le token et refresh_token
        localStorage.setItem("token", loginResponse.data.token);
        localStorage.setItem("refresh_token", loginResponse.data.refresh_token);

        // Redirection vers la page d'accueil ou une autre page
        router.push("/");

        console.log("Connexion réussie :", loginResponse.data);
      } else {
        console.error("Erreur de connexion :", loginResponse.data?.error || "Une erreur s'est produite");
      }

    } else {
      console.error("Erreur d'inscription :", registerResponse.data?.error || "Une erreur s'est produite");
    }
    
  } catch (error) {
    console.error("Erreur d'inscription ou de connexion :", error.response?.data?.error || error.message);
  } finally {
    loading.value = false; 
  }
};
</script>
