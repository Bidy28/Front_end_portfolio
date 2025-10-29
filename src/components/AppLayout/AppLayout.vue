<script setup>
defineProps({
  fontSize: String,
});
</script>

<template>
  <v-app id="app" class="text-body-2" :font-size="fontSize">
    <slot name="menu"></slot>
    <slot name="top"></slot>
    <slot name="main"></slot>
  </v-app>
</template>
