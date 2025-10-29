<template>
  <Container>
    <h2 class="title">Gestion des Entrées</h2>

    <div class="form-container">
      <div class="form-group">
        <label for="nom">Nom de l'entrée</label>
        <input
          type="text"
          v-model="newEntry.nom"
          class="form-control"
          id="nom"
          placeholder="Entrez le nom"
        />
      </div>
      <button @click="addEntry" class="btn-add">Ajouter</button>
    </div>

   
    <v-toolbar color="primary">
      <v-toolbar-title> Liste des entrées </v-toolbar-title>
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
      :items="entries"
      :search="search"
      item-key="id"
      class="entry-table elevation-1"
      hide-default-footer
      @page-count="pageCount = $event"
      :page.sync="page"
    >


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
        <v-btn icon color="red" @click="deleteEntry(item.id)">
          <v-icon>mdi-delete</v-icon>
        </v-btn>
      </template>
    </v-data-table>
    <v-pagination v-model="page" :length="pageCount"></v-pagination>

    <v-dialog v-model="editModal" max-width="500px">
      <v-card>
        <v-card-title>
          <span class="headline">Éditer l'entrée</span>
        </v-card-title>
        <v-card-text>
          <v-container>
            <v-row>
              <v-col cols="12">
                <v-text-field
                  v-model="editEntryData.nom"
                  label="Nom de l'entrée"
                  required
                ></v-text-field>
              </v-col>
            </v-row>
          </v-container>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="blue darken-1" text @click="editModal = false"
            >Annuler</v-btn
          >
          <v-btn color="blue darken-1" text @click="updateEntry"
            >Enregistrer</v-btn
          >
        </v-card-actions>
      </v-card>
    </v-dialog>
  </Container>
</template>
<script setup>
import { ref, onMounted } from "vue";
import { Get, Post, Put, Delete, showMessage } from "../../http";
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

const entries = ref([]);
const newEntry = ref({
  mouvement_id: "",
  nom: "",
});
const editMode = ref(false);
const editEntryId = ref(null);
const search = ref("");
const page = ref(1);
const pageCount = ref(0);
const itemsPerPage = ref(10);
const editModal = ref(false);
const editEntryData = ref({
  nom: "",
});

const headers = ref([
  { title: "Nom", key: "nom" },
  { title: "Créé le", key: "created_at" },
  { title: "Mis à jour le", key: "updated_at" },
  { title: "Actions", key: "actions", sortable: false },
]);

const fetchEntries = async () => {
  try {
    const response = await Get({ url: "/entree" });
    entries.value = response.data;
  } catch (error) {
    console.error("Erreur lors du chargement des entrées :", error);
  }
};

// Ajoute une nouvelle entrée
const addEntry = async () => {
  try {
    const response = await Post({
      url: "/entrer",
      data: newEntry.value,
    });
    if (response.status === 200) {
      entries.value.push(response.data);
      resetForm();
      showMessage("Entrée ajoutée avec succès !", "success");
      await fetchEntries();
    }
  } catch (error) {
    console.error("Erreur lors de l'ajout de l'entrée :", error);
  }
};

// Ouvre le modal d'édition
const openEditModal = (item) => {
  editEntryData.value = { ...item };
  editEntryId.value = item.id;
  editModal.value = true;
};

// Enregistre les modifications sur une entrée existante
const updateEntry = async () => {
  try {
    const response = await Put({
      url: `/entrer/${editEntryId.value}`,
      data: editEntryData.value,
    });
    if (response.status === 200) {
      const index = entries.value.findIndex(
        (entry) => entry.id === editEntryId.value
      );
      if (index !== -1) entries.value[index] = response.data;
      editModal.value = false;
      resetForm();
      showMessage("Entrée mise à jour avec succès !", "success");
      await fetchEntries();
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour de l'entrée :", error);
  }
};

const deleteEntry = async (id) => {
  try {
    await Delete({ url: `/entrer/${id}` });
    entries.value = entries.value.filter((entry) => entry.id !== id);
    showMessage("Entrée supprimée avec succès !", "success");
  } catch (error) {
    console.error("Erreur lors de la suppression de l'entrée :", error);
  }
};

const resetForm = () => {
  newEntry.value = { mouvement_id: "", nom: "" };
  editMode.value = false;
  editEntryId.value = null;
  editEntryData.value = { nom: "" };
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
  fetchEntries();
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

/* Champ de texte pour le nom */
.form-control {
  width: 100%;
  padding: 8px;
  font-size: 16px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  transition: border-color 0.2s;
}

.form-control:focus {
  border-color:#6ea8a1;
  outline: none;
}

/* Bouton d'ajout */
.btn-add {
  color: white;
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
  background-color: #608b84;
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

/* Tableau des entrées */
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
