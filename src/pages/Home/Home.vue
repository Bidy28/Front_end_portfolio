<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { MENUS } from "@/constantes/index.js";
import { hasPermission } from "@/utils/utils.js";

const router = useRouter();

const goTo = (href) => {
  if (href) {
    router.push(href);
  }
};

// Récupérer les permissions de l'utilisateur depuis le localStorage
const userPermissions = ref([]);

// Vérification et récupération des permissions
try {
  const permissions = localStorage.getItem("permissions");
  console.log("Permissions from localStorage:", permissions);
  
  // Vérification de la validité du JSON
  if (permissions && permissions.trim() !== "") {
    userPermissions.value = JSON.parse(permissions);
  } else {
    userPermissions.value = []; // Aucune permission ou chaîne vide
  }
} catch (error) {
  console.error("Erreur lors du parsing des permissions :", error);
  userPermissions.value = []; // Valeur par défaut en cas d'erreur
}

// Filtrer les éléments de menu en fonction des permissions de l'utilisateur
const items = computed(() => {
  return MENUS.flatMap((menu) => {
    // Vérifier si le menu a des enfants
    if (menu.children) {
      return menu.children.flatMap(child => {
        // Inclure les enfants qui n'ont pas de clé ou si l'utilisateur a la permission
        if (!child.key || hasPermission(child.key, userPermissions.value)) {
          return [child]; // Retourner l'enfant s'il peut être affiché
        }
        return []; // Ne rien retourner si l'enfant ne peut pas être affiché
      });
    } else {
      // Inclure le menu si l'utilisateur a la permission ou s'il n'a pas de clé
      if (!menu.key || hasPermission(menu.key, userPermissions.value)) {
        return [menu]; // Retourner le menu s'il peut être affiché
      }
    }
    return []; // Ne rien retourner si aucune condition n'est remplie
  });
});
</script>

<template>
  <v-col>
    <h1 class="text-center mt-5 mb-5">
      {{ $t("home") }}
    </h1>
    <v-container>
      <v-row class="mx-auto">
        <template v-for="item in items" :key="item.title">
          <v-col
            cols="12"
            md="3"
            class="text-center"
          >
            <v-card
              v-if="!item.key || hasPermission(item.key, userPermissions)"
              variant="tonal"
              class="mx-auto py-2 bg-white"
              max-width="344"
              color="white"
              elevation="2"
              @click="goTo(item.href)"
            >
              <v-icon
                class="mb-0 text-center"
                color="primary"
                :icon="item.icon"
                size="95"
              ></v-icon>
              <v-card-title
                class="text-body-2 font-weight-bold text-center text-grey-darken-4"
              >
                {{ $t(item.title) }}
              </v-card-title>
            </v-card>
          </v-col>
        </template>
      </v-row>
    </v-container>
  </v-col>
</template>
