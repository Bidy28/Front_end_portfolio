<template>
  <v-list>
    <v-list-item>
      <template v-slot:prepend>
        <router-link :to="ROUTES.profile.path">
          <v-avatar>
            <img
              :src="user.profile_photo_url || defaultAvatar"
              alt="Avatar"
              class="avatar-image"
              loading="lazy"
            />
          </v-avatar>
        </router-link>
      </template>
      <router-link :to="ROUTES.profile.path" style="text-decoration: none; color: inherit;">
        <v-list-item-title style="padding-left: 20px;">{{ user.name || "Utilisateur" }}</v-list-item-title>
      </router-link>
    </v-list-item>
  </v-list>
</template>

<script setup>
import { API, ROUTES } from "@/constantes/index.js";

const props = defineProps({
  user: {
    type: Object,
    required: true,
    default: () => ({
      name: localStorage.getItem('name') || "Utilisateur",
      profile_photo_url: localStorage.getItem('profile_photo_url'),
    }),
  },
});

// Génération des paramètres de requête pour l'avatar par défaut
const generateQueryParams = (name, color, background) => {
  const params = new URLSearchParams({
    name: name,
    color: color,
    background: background,
  });
  return `?${params.toString()}`;
};

// Avatar par défaut basé sur l'initiale de l'utilisateur si la photo de profil n'existe pas
const defaultAvatar = `${API.profile_api}${generateQueryParams(
  props.user.name ? props.user.name[0] : "U",
  "7F9CF5",
  "EBF4FF"
)}`;
</script>

<style scoped>
.avatar-image {
  width: 100%; /* Ajuster la largeur pour remplir le v-avatar */
  height: 100%; /* Ajuster la hauteur pour remplir le v-avatar */
  object-fit: cover; /* Pour maintenir le ratio d'aspect de l'image */
}

.router-link {
  text-decoration: none; /* Supprime le soulignement par défaut */
  color: inherit; /* Prend la couleur du texte parent */
}
</style>
