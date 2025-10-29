<template>
    <span>
      <template v-if="currentEcheancePm">
        <button
          class="btn btn-default btn-sm dropdown-toggle btn-suivi"
          :title="currentEcheancePm.etat.nom"
          :style="`color:white;background-color:${currentEcheancePm.etat.couleur}`"
          type="button"
          data-toggle="dropdown"
        >
          <i :class="`fa ${currentEcheancePm.etat.icon ? currentEcheancePm.etat.icon : 'fa-minus'}`"></i>
        </button>
      </template>
      <template v-else>
        <button
          class="btn btn-default btn-sm dropdown-toggle btn-suivi"
          title="Pas encore d'état"
          type="button"
          data-toggle="dropdown"
        >
          <i class="fa fa-minus"></i>
        </button>
      </template>
  
      <ul class="dropdown-menu ul-suivi">
        <li
          role="presentation"
          v-for="etat in echeance.etats"
          :key="etat.id"
          @click="updateEcheancePm(etat)"
          :style="{ backgroundColor: etat.couleur }"
        >
          <a class="li-suivi">{{ etat.nom }}</a>
        </li>
      </ul>
    </span>
  </template>
  
  <script setup>
  import { defineProps, defineEmits } from 'vue';
  
  const props = defineProps({
    currentEcheancePm: Object,
    echeance: Object,
  });
  
  const emit = defineEmits(['update']);
  
  const updateEcheancePm = (etat) => {
    emit('update', etat);
  };
  </script>
  
  <style scoped>
  .btn-suivi {
    width: 40px;
  }
  
  .li-suivi {
    color: white;
    cursor: pointer;
    text-align: center;
  }
  
  .ul-suivi {
    padding-top: 0px;
    padding-bottom: 0px;
  }
  </style>
  