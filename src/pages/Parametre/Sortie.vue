<template>
    <Container>
      <h2 class="title">Gestion des Sorties</h2>
  
      <div class="form-container">
        <div class="form-group">
          <label for="libelle">Libellé de la sortie</label>
          <input
            type="text"
            v-model="newSortie.libelle"
            class="form-control"
            id="libelle"
            placeholder="Entrez le libellé"
          />
        </div>
        <div class="form-group">
          <label for="montant">Montant</label>
          <input
            type="number"
            v-model="newSortie.montant"
            class="form-control"
            id="montant"
            placeholder="Entrez le montant"
          />
        </div>
        <button @click="addSortie" class="btn-add">Ajouter</button>
      </div>
  
      <v-toolbar color="primary">
      <v-toolbar-title> Liste des sorties </v-toolbar-title>
      <v-text-field
        v-model="search"
        variant="outlined"
        class="mr-10 text-black"
        prepend-inner-icon="mdi-magnify"
        placeholder="Rechercher ..."
      ></v-text-field>
    </v-toolbar>
      <v-data-table
        :headers="headers"
        :items="sorties"
        :search="search"
        item-key="id"
        class="entry-table elevation-1"
        hide-default-footer
        @page-count="pageCount = $event"
        :page.sync="page"
      >
        <template v-slot:item.montant="{ item }">
          {{ 
            formatMontant(item.montant)
          }} Ar
           </template>
        
  
        <template v-slot:item.created_at="{ item }">
          {{ formatDate(item.created_at) }}
        </template>
  
        <template v-slot:item.updated_at="{ item }">
          {{ formatDate(item.updated_at) }}
        </template>
  
        <template v-slot:item.actions="{ item }">
          <v-btn icon color="warning" @click="openEditModal(item)">
            <v-icon>mdi-pencil</v-icon>
          </v-btn>
          <v-btn icon color="red" @click="deleteSortie(item.id)">
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </template>
      </v-data-table>
      <v-pagination v-model="page" :length="pageCount"></v-pagination>
  
      <v-dialog v-model="editModal" max-width="500px">
        <v-card>
          <v-card-title>
            <span class="headline">Éditer la sortie</span>
          </v-card-title>
          <v-card-text>
            <v-container>
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="editSortieData.libelle"
                    label="Libellé de la sortie"
                    required
                  ></v-text-field>
                </v-col>
                <v-col cols="12">
                  <v-text-field
                    v-model="editSortieData.montant"
                    label="Montant"
                    type="number"
                    required
                  ></v-text-field>
                </v-col>
              </v-row>
            </v-container>
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="blue darken-1" text @click="editModal = false">Annuler</v-btn>
            <v-btn color="blue darken-1" text @click="updateSortie">Enregistrer</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </Container>
  </template>


<script setup>
import { ref, onMounted } from "vue";
import { Get, Post, Put, Delete, showMessage , formatMontant} from "../../http";
import Container from "@/components/Container/Container.vue";
import {
  VDataTable,
  VBtn,
  VIcon,
  VToolbar,
  VToolbarTitle,
  VSpacer,
  VPagination,
  VDialog,
  VCard,
  VCardTitle,
  VCardText,
  VCardActions,
  VContainer,
  VRow,
  VCol,
  VTextField,
} from "vuetify/components";

const sorties = ref([]);
const newSortie = ref({
  mouvement_id: "",
  libelle: "",
  montant: "",
});
const editMode = ref(false);
const editSortieId = ref(null);
const search = ref("");
const page = ref(1);
const pageCount = ref(0);
const itemsPerPage = ref(10);
const editModal = ref(false);
const editSortieData = ref({
  libelle: "",
  montant: "",
});

const headers = ref([
  { title: "Libellé", key: "libelle" },
  { title: "Montant", key: "montant" },
  { title: "Créé le", key: "created_at" },
  { title: "Mis à jour le", key: "updated_at" },
  { title: "Actions", key: "actions", sortable: false },
]);

const fetchSorties = async () => {
  try {
    const response = await Get({ url: "/sortie" });
    sorties.value = response.data;
  } catch (error) {
    console.error("Erreur lors du chargement des sorties :", error);
  }
};

const addSortie = async () => {
  const montant = Number(newSortie.value.montant);
  if (isNaN(montant) || montant <= 0) {
    showMessage("Le montant doit être supérieur à 0.", "error");
    return;
  }
  try {
    const response = await Post({
      url: "/sortie",
      data: newSortie.value,
    });
    sorties.value.push(response.data);
    resetForm();
    showMessage("Sortie ajoutée avec succès !", "success");
    await fetchSorties();
  } catch (error) {
    console.error("Erreur lors de l'ajout de la sortie :", error);
  }
};

const openEditModal = (item) => {
  editSortieData.value = { ...item };
  editSortieId.value = item.id;
  editModal.value = true;
};

// Enregistre les modifications sur une sortie existante
const updateSortie = async () => {
  try {
    const response = await Put({
      url: `/sortie/${editSortieId.value}`,
      data: editSortieData.value,
    });
    if (response.status === 200) {
      const index = sorties.value.findIndex(
        (sortie) => sortie.id === editSortieId.value
      );
      if (index !== -1) sorties.value[index] = response.data;
      editModal.value = false;
      resetForm();
      showMessage("Sortie mise à jour avec succès !", "success");
      console.log("Sortie mise à jour :", response.data);
      await fetchSorties();
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la sortie :", error);
  }
};

const deleteSortie = async (id) => {
  try {
    await Delete({ url: `/sortie/${id}` });
    sorties.value = sorties.value.filter((sortie) => sortie.id !== id);
    showMessage("Sortie supprimée avec succès !", "success");
  } catch (error) {
    console.error("Erreur lors de la suppression de la sortie :", error);
  }
};

const resetForm = () => {
  newSortie.value = { mouvement_id: "", libelle: "", montant: "" };
  editMode.value = false;
  editSortieId.value = null;
  editSortieData.value = { libelle: "", montant: "" };
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};


onMounted(() => {
  fetchSorties();
});
</script>


<style scoped>
.title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
}

.form-container {
  display: flex;
  align-items: center;
  background-color: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.form-group {
  flex-grow: 1;
  margin-right: 15px;
}

.form-control {
  width: 100%;
  padding: 8px;
  font-size: 16px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  transition: border-color 0.2s;
}

.form-control:focus {
  border-color: #007bff;
  outline: none;
}

.btn-add {
  background-color: #608b84;
  color: white;
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-add:hover {
  background-color: #6ea8a1;
}

.search-bar-container {
  display: flex;
  justify-content: center;
  margin-bottom: 15px;
}

/* Barre de recherche */
.search-bar {
  width: 300px; /* Largeur fixe */
  padding: 8px;
  font-size: 16px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  transition: border-color 0.2s;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.search-bar:focus {
  border-color: #007bff;
  outline: none;
}

/* Tableau des sorties */
.entry-table {
  border-radius: 8px;
  overflow: hidden;
}

.entry-table .v-data-table-header {
  background-color: #f1f3f5;
}

.entry-table .v-data-table-header th {
  font-weight: bold;
  color: #333;
}

.entry-table .v-data-table__divider {
  border-top: 1px solid #e9ecef;
}

.entry-table .v-btn {
  color: #495057;
  transition: color 0.2s;
}

.entry-table .v-btn:hover {
  color: #212529;
}

.v-icon {
  font-size: 18px;
}
</style>
