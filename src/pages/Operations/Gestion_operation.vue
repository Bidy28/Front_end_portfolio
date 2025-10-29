<script setup>
import { ref, onMounted, computed } from "vue";
import { Get, Post, showMessage } from "../../http";
import Container from "@/components/Container/Container.vue";

const search = ref("");

const headers = [
  { title: "ID Nature Sortie", key: "id_nature_sortie" },
  { title: "Date de paiement", key: "date_de_paiment" },
  { title: "Mois", key: "mois" },
  { title: "Année", key: "annee" },
  { title: "User ID", key: "user_id" },
  { title: "ID Type", key: "id_type" },
  { title: "Libellé", key: "libelle" },
  { title: "Débit", key: "debit" },
  { title: "Crédit", key: "credit" },
  { title: "Reste à payer", key: "reste_a_payer" },
  { title: "Is Partial", key: "is_partial" },
  { title: "Actions", key: "actions", sortable: false },
];
const itemsPerPage = ref(5);
const operations = ref([]);
const selectedMembers = ref([]);
const isModalEditVisible = ref(false);

const openInfoModal = () => {
  isModalEditVisible.value = true;
  console.log(selectedMembers.value);
};

const fetchOperations = async () => {
  try {
    const response = await Get({ url: `/operations` });
    if (response.status === 200) {
      operations.value = response.data;
    } else {
      console.error(response);
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des opérations:", error);
  }
};

onMounted(() => {
  fetchOperations();
});
</script>
<template>
  <Container>
    <v-toolbar>
      <v-toolbar-title>Gestion des opérations</v-toolbar-title>
      <v-spacer></v-spacer>
      <v-text-field
        v-model="search"
        label="Rechercher"
        dense
        solo
      ></v-text-field>
    </v-toolbar>
    <v-toolbar>
      <v-btn @click="openInfoModal" color="primary">Modifier Multiple</v-btn>
    </v-toolbar>
    <v-data-table
      :headers="headers"
      :items="operations"
      :search="search"
      :items-per-page="itemsPerPage"
      class="elevation-1"
      show-select
      v-model="selectedMembers"
    >
      <template v-slot:item.actions="{ item }">
        <v-avatar
          class="btn-add mr-2"
          :color="'secondary'"
          size="40"
          @click="openInfoModal(item)"
        >
          <v-icon>mdi-pencil</v-icon>
        </v-avatar>

        <v-avatar
          class="btn-add"
          color="red"
          size="40"
          @click="openDeleteModal(item)"
        >
          <v-icon>mdi-delete</v-icon>
        </v-avatar>
      </template>
    </v-data-table>

    <v-dialog v-model="isModalEditVisible" persistent max-width="600px">
      <v-card>
        <v-card-title>
          <span class="headline">Modifier les informations</span>
        </v-card-title>
        <v-row>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="selectedMembers.id_nature_sortie"
              label="ID Nature Sortie"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="selectedMembers.date_paiment"
              label="Date de paiement"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="selectedMembers.mois"
              label="Mois"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="selectedMembers.annee"
              label="Année"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="selectedMembers.user_id"
              label="User ID"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="selectedMembers.id_type"
              label="ID Type"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="selectedMembers.libelle"
              label="Libellé"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="selectedMembers.debit"
              label="Débit"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="selectedMembers.credit"
              label="Crédit"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="selectedMembers.reste_a_payer"
              label="Reste à payer"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="selectedMembers.is_partial"
              label="Is Partial"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="4" md="12">
              <v-btn @click="" class="mr-3" color="primary">Modifier</v-btn>
            <v-btn @click="isModalEditVisible = false" color="error">Fermer</v-btn>
          </v-col>
        </v-row>
      </v-card>
    </v-dialog>
  </Container>
</template>
