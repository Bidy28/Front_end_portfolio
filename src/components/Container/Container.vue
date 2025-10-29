<template>
  <component
    :is="containerTag"
    v-bind="containerTag === 'v-col' ? colProps : {}"
  >
    <v-card :height="cardHeight" :style="cardStyle">
      <v-card-title>
        <h4>{{ title ? $t(title) : "" }}</h4>
      </v-card-title>
      <v-col class="col-content">
        <slot></slot>
      </v-col>
    </v-card>
  </component>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount, watch, nextTick } from "vue";

const props = defineProps({
  title: String,
  type: {
    type: String,
    default: "large",
  },
});

// Props pour le conteneur
const colProps = {
  cols: "12",
  md: "12",
  class: "mx-auto",
};

// Calcul dynamique du conteneur utilisé
const containerTag = computed(() => {
  return props.type === "short" ? "v-container" : "v-col";
});

// Références pour la hauteur et le style de la carte
const cardHeight = ref(0);
const cardStyle = ref({
  overflowY: "auto", // Défilement par défaut
});

const updateCardHeight = async () => {
  await nextTick();
  const windowHeight = window.innerHeight;
  const headerOffset = 75; 
  const maxHeight = windowHeight - headerOffset;

  // Calculer la hauteur du contenu
  const contentElement = document.querySelector(".col-content");
  const contentHeight = contentElement?.scrollHeight || 0;

  cardHeight.value = maxHeight;
  cardStyle.value = contentHeight > maxHeight
    ? { overflowY: "auto" }
    : { overflowY: "hidden" };
};

onMounted(() => {
  updateCardHeight();
  window.addEventListener("resize", updateCardHeight);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", updateCardHeight);
});

watch(
  () => props.title, // Peut inclure d'autres dépendances dynamiques
  () => {
    updateCardHeight();
  }
);

let observer;
onMounted(() => {
  const contentElement = document.querySelector(".col-content");
  if (contentElement) {
    observer = new MutationObserver(() => {
      updateCardHeight();
    });
    observer.observe(contentElement, {
      childList: true, 
      subtree: true,   
    });
  }
});

onBeforeUnmount(() => {
  if (observer) observer.disconnect();
});
</script>

<style scoped>
.full-height-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.col-content {
  display: flex;
  flex-direction: column;
  justify-content: flex-start; 
  min-height: 100%; 
  padding: 10px;
  box-sizing: border-box;
}
</style>
