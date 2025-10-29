<template>
    <Container>
      <h2 class="title">Gestion des Modules</h2>
  
      <div class="form-container">
        <div class="form-group">
          <label for="name">Nom du module</label>
          <input
            type="text"
            v-model="newModule.name"
            class="form-control"
            id="name"
            placeholder="Entrez le name du module"
          />
        </div>
        <button @click="addModule" class="btn-add">Ajouter</button>
      </div>
  
      <v-toolbar color="primary">
        <v-toolbar-title> Liste des modules </v-toolbar-title>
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
        :items="modules"
        :search="search"
        item-key="id"
        class="module-table elevation-1"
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
          <v-btn icon color="red" @click="deleteModule(item.id)">
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </template>
      </v-data-table>
      <v-pagination v-model="page" :length="pageCount"></v-pagination>
  
      <v-dialog v-model="editModal" max-width="500px">
        <v-card>
          <v-card-title>
            <span class="headline">Éditer le module</span>
          </v-card-title>
          <v-card-text>
            <v-container>
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="editModuleData.name"
                    label="Nom du module"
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
            <v-btn color="blue darken-1" text @click="updateModule"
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
  
  const modules = ref([]);
  const newModule = ref({
    name: "",
  });
  const editMode = ref(false);
  const editModuleId = ref(null);
  const search = ref("");
  const page = ref(1);
  const pageCount = ref(0);
  const itemsPerPage = ref(100);
  const editModal = ref(false);
  const editModuleData = ref({
    name: "",
  });
  
  const headers = ref([
    { title: "name", key: "name" },
    { title: "Créé le", key: "created_at" },
    { title: "Mis à jour le", key: "updated_at" },
    { title: "Actions", key: "actions", sortable: false },
  ]);
  
  const fetchModules = async () => {
    try {
      const response = await Get({ url: "/module" });
      modules.value = response.data;
    } catch (error) {
      console.error("Erreur lors du chargement des modules :", error);
    }
  };
  
  const addModule = async () => {
    try {
      const response = await Post({
        url: "/module",
        data: newModule.value,
      });
      if (response.status === 200) {
        modules.value.push(response.data);
        resetForm();
        showMessage("Module ajouté avec succès !", "success");
        await fetchModules();
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout du module :", error);
    }
  };
  
  const openEditModal = (item) => {
    editModuleData.value = { ...item };
    editModuleId.value = item.id;
    editModal.value = true;
  };
  
  const updateModule = async () => {
    try {
      const response = await Put({
        url: `/module/${editModuleId.value}`,
        data: editModuleData.value,
      });
      if (response.status === 200) {
        const index = modules.value.findIndex(
          (module) => module.id === editModuleId.value
        );
        if (index !== -1) modules.value[index] = response.data;
        editModal.value = false;
        resetForm();
        showMessage("Module mis à jour avec succès !", "success");
        await fetchModules();
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour du module :", error);
    }
  };
  
  const deleteModule = async (id) => {
    try {
      await Delete({ url: `/module/${id}` });
      modules.value = modules.value.filter((module) => module.id !== id);
      showMessage("Module supprimé avec succès !", "success");
    } catch (error) {
      console.error("Erreur lors de la suppression du module :", error);
    }
  };
  
  const resetForm = () => {
    newModule.value = { name: "" };
    editMode.value = false;
    editModuleId.value = null;
    editModuleData.value = { name: "" };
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
    fetchModules();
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
    border-color:#6ea8a1;
    outline: none;
  }
  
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
  
  .search-bar {
    width: 300px; 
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
  