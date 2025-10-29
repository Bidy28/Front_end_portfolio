<script setup>
import AppLayout from "@/components/AppLayout/AppLayout.vue";
import TopBar from "@/components/TopBar/TopBar.vue";
import MenuBar from "@/components/MenuBar/MenuBar.vue";
import { APP, MENUS } from "@/constantes/index.js";
import { ref, computed, provide } from "vue";
import { useMediaQuery } from "@vueuse/core";

const isLargeScreen = useMediaQuery("(min-width: 600px)");

const drawer = ref(isLargeScreen.value ? true : false);
const rail = ref(true);

const handleIconClick = (value) => {
  drawer.value = value.drawer;
  rail.value = value.rail;
};

const shouldMakeTemporary = computed(() => {
  return isLargeScreen.value;
});

provide("isLargeScreen", isLargeScreen);
</script>

<template>
  <AppLayout :fontSize="APP.fontSize">
    <template v-slot:top>
      <TopBar
        :rail="rail"
        :drawer="drawer"
        @clickIcon="handleIconClick"
        :shouldMakeTemporary="shouldMakeTemporary"
      />
    </template>
    <template v-slot:menu>
      <MenuBar
        :items="MENUS"
        :rail="rail"
        :drawer="drawer"
        :theme="APP.theme"
        :temporary="shouldMakeTemporary"
        @update:drawer="drawer = $event"
        :shouldMakeTemporary="shouldMakeTemporary"
        :color="APP.menubar.color"
      />
    </template>
    <template v-slot:main>
      <v-main :style="APP.main.style">
        <router-view />
      </v-main>
    </template>
  </AppLayout>
</template>
