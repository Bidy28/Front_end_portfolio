<script setup>
import Image from "@/assets/img/404.png";
import { ROUTES } from "@/constantes/routes";
import { useRouter } from "vue-router";

const router = useRouter();

const navigateToHome = () => {
  router.push(ROUTES.home.path);
};
</script>

<template>
  <v-container
    class="d-flex flex-column align-center mt-16"
    style="height: 85vh"
    fluid
    transition="fade-transition"
  >
    <v-col>
      <v-img :src="Image" height="250" class="text-center col-12"></v-img>
    </v-col>

    <v-col>
      <h1 class="text-center col-12">404 - Not Found</h1>
      <v-btn
        class="mx-auto my-2 d-flex align-center"
        prepend-icon="mdi-arrow-left"
        density="comfortable"
        elevation="1"
        @click="navigateToHome"
        color="primary"
      >
        Revenir
      </v-btn>
    </v-col>
  </v-container>
</template>
