<script setup>
import { APP } from "@/constantes/index.js";
import UserDetail from "@/components/UserDetail/UserDetail.vue";
import Notification from "@/components/Notification/Notification.vue";
import { logout } from "@/utils/utils";

const { theme } = APP;

const props = defineProps({
  drawer: Boolean,
  shouldMakeTemporary: Boolean,
  rail: Boolean,
  userId:String,
});

const emit = defineEmits(["clickIcon"]);

const handleClick = () => {
  if (props.shouldMakeTemporary) {
    emit("clickIcon", { drawer: props.drawer, rail: !props.rail });
  } else {
    emit("clickIcon", { drawer: !props.drawer, rail: false });
  }
};
</script>

<template>
  <v-app-bar
    flat
    border
    :elevation="2"
    density="compact"
    style="border-width: 0 0 1px 0; position: fixed"
    :theme="theme"
  >
    <template v-slot:prepend>
      <v-app-bar-nav-icon @click.stop="handleClick"></v-app-bar-nav-icon>
    </template>

    <v-app-bar-title> {{ APP.appName }} </v-app-bar-title>

    <template v-slot:append>
      <v-col>
        <v-select
          class="mt-5 float-right w-15"
          density="compact"
          :items="$i18n.availableLocales"
          v-model="$i18n.locale"
          variant="underlined"
          prepend-inner-icon="mdi-translate"
        >
        </v-select>
      </v-col>

      <notification :userId="userId"></notification>

      <v-menu transition="scale-transition">
        <template v-slot:activator="{ props }">
          <v-icon icon="mdi-account" class="mx-5" v-bind="props"></v-icon>
        </template>
        <v-card max-width="300">
          <user-detail></user-detail>
          <v-divider></v-divider>
          <v-list density="compact">
            <v-list-item prepend-icon="mdi-logout" @click="logout" title="Déconnexion">
            </v-list-item>
          </v-list>
        </v-card>
      </v-menu>
    </template>
  </v-app-bar>
</template>





