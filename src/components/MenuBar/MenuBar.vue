<script setup>
import { computed, ref } from "vue";
import UserDetail from "@/components/UserDetail/UserDetail.vue";
import { hasPermission, checkPermissions } from "@/utils/utils.js";
import { useRouter } from "vue-router";
import { logout } from "@/utils/utils";


const router = useRouter();
const emit = defineEmits(["update:drawer"]);

const goTo = (href) => {
  if (href) {
    router.push(href);
  }
};

const props = defineProps({
  drawer: Boolean,
  rail: Boolean,
  width: {
    type: [Number, String],
    default: 250,
  },
  temporary: Boolean,
  theme: String,
  location: {
    type: String,
    default: "left",
  },
  shouldMakeTemporary: Boolean,
  user: {
    type: Object,
    required: true,
  },
  items: {
    type: Array,
    required: true,
    default: () => [],
  },
  color: {
    type: String,
    default: "primary",
  },
});

const localDrawer = computed({
  get: () => props.drawer,
  set: (value) => {
    emit("update:drawer", value);
  },
});

// Récupérer les permissions de l'utilisateur depuis le localStorage
const userPermissions = ref([]);

try {
  const permissions = localStorage.getItem("permissions");
  console.log("Permissions from localStorage:", permissions);
  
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
const filteredItems = computed(() => {
  return props.items.flatMap(item => {
    // Vérifier si l'élément a une clé et si l'utilisateur a la permission
    const canDisplayItem = !item.key || checkPermissions(item.key, userPermissions.value);

    // Si l'élément a des enfants, on les filtre aussi
    if (item.children) {
      item.children = item.children.filter(child => {
        return !child.key || hasPermission(child.key, userPermissions.value);
      });
    }

    // Retourner l'élément s'il peut être affiché
    return canDisplayItem ? [item] : [];
  });
});
</script>

<template>
  <v-navigation-drawer
    v-model="localDrawer"
    :rail="rail"
    :width="width"
    expand-on-hover
    :theme="theme"
    :temporary="temporary"
    :permanent="shouldMakeTemporary"
    :location="location"
    :color="color"
  >
    <perfect-scrollbar>
      <user-detail :user="user" />
      <v-divider></v-divider>
      <v-list>
        <template v-for="(item, i) in filteredItems" :key="i">
          <v-list-item
            v-if="!item.children && (!item.key || hasPermission(item.key, userPermissions))"
            :prepend-icon="item.icon"
            @click="goTo(item.href)"
            :subtitle="$t(item.title) ? $t(item.title) : item.title"
            :value="item.title"
          ></v-list-item>
          <v-list-group v-else>
            <template v-slot:activator="{ props }">
              <v-list-item
                v-bind="props"
                :prepend-icon="item.icon"
                :subtitle="$t(item.title) ? $t(item.title) : item.title"
                v-if="!item.key || checkPermissions(item.key, userPermissions)"
              ></v-list-item>
            </template>

            <v-list-item
              class="mr-n10"
              v-for="(child, j) in item.children"
              :key="j + i"
              v-show="!child.key || hasPermission(child.key, userPermissions)"
              :subtitle="$t(child.title) ? $t(child.title) : child.title"
              @click="goTo(child.href)"
              :prepend-icon="child.icon"
              :value="child.title"
            ></v-list-item>
          </v-list-group>
        </template>
      </v-list>
    </perfect-scrollbar>
    <template v-slot:append>
      <v-list>
        <v-list-item
          density="compact"
          elevation="4"
          prepend-icon="mdi-logout"
          title="Déconnexion"
          @click="logout"
          class="rounded text-center bg-secondary"
          append-icon="test"
          color="secondary"
          block
        >
        </v-list-item>
      </v-list>
    </template>
  </v-navigation-drawer>
</template>

<style lang="scss">
@import "./MenuBar.scss";
</style>
