<template>
  <Container title="Assignation des Modules">
    <div>
      <!-- Dropdown pour la sélection des modules -->
      <div class="form-group">
        <label for="module-select">Sélectionnez un module :</label>
        <select
          id="module-select"
          v-model="selectedModuleId"
          @change="fetchAssignedUsers"
        >
          <option
            v-for="module in modulesList"
            :key="module.id"
            :value="module.id"
          >
            {{ module.name }}
          </option>
        </select>
      </div>

      <button class="btn btn-add" @click="assignModules">Assigner</button>
      <div class="pt-3">
        <v-data-table
          height="75vh"
          fixed-header
          :page="page"
          :items-per-page="itemsPerPage"
          class="elevation-1 px-6"
          :headers="headers"
          :items="paginatedUsers"
          hide-default-footer
        >
          <template v-slot:item.assign="{ item }">
            <input type="checkbox" v-model="item.assigned" />
          </template>

          <template v-slot:bottom>
            <div class="text-center pt-2">
              <v-pagination v-model="page" :length="pageCount"></v-pagination>
            </div>
          </template>
        </v-data-table>
      </div>
    </div>
  </Container>
</template>

<script setup>
import Container from "@/components/Container/Container.vue";
import { ref, onMounted, computed, watch } from "vue";
import { Get, Post, showMessage } from "../../http";

const itemsPerPage = ref(100); // Nombre d'éléments par page
const page = ref(1); // Page active
const headers = [
  { title: "Utilisateur", key: "name" },
  { title: "Email", key: "email" },
  { title: "Assigner", key: "assign", sortable: false },
];

const users = ref([]);
const modulesList = ref([]); // Liste des modules
const selectedModuleId = ref(null); // Module sélectionné

const fetchUsers = async () => {
  try {
    const response = await Get({
      url: `/users`,
    });

    if (response.status === 200) {
      users.value = response.data.map((user) => ({
        ...user,
        roles: Array.isArray(user.roles) ? user.roles : [],
      }));
    } else {
      console.log(response);
    }
  } catch (error) {
    console.log(error);
  }
};

// Récupérer la liste des modules
const fetchModulesList = async () => {
  try {
    const response = await Get({ url: `/module` });
    modulesList.value = response.data || [];
    console.log(modulesList);
  } catch (error) {
    console.error("Erreur lors de la récupération des modules :", error);
  }
};

// Récupérer les utilisateurs assignés à un module
const fetchAssignedUsers = async () => {
  if (!selectedModuleId.value) return;
  try {
    const response = await Get({
      url: `/modules/${selectedModuleId.value}/users`,
    });
    const assignedUserIds = response.data.user_ids || [];

    users.value.forEach((user) => {
      user.assigned = assignedUserIds.includes(user.id);
    });
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des utilisateurs assignés :",
      error
    );
  }
};

// Assigner les utilisateurs sélectionnés à un module
const assignModules = async () => {
  try {
    const assignedUserIds = users.value
      .filter((user) => user.assigned)
      .map((user) => user.id);

    const response = await Post({
      url: `/modules/${selectedModuleId.value}/assign-users`,
      data: { user_ids: assignedUserIds },
    });

    if (response.status === 200) {
      showMessage("Modules assignés avec succès.", "success");
    } else {
      showMessage("Erreur lors de l'assignation des modules.", "error");
    }
  } catch (error) {
    console.error("Erreur lors de l'assignation des modules :", error);
    showMessage("Erreur lors de l'assignation des modules.", "error");
  }
};

// Pagination pour les utilisateurs
const paginatedUsers = computed(() => {
  const start = (page.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return users.value.slice(start, end);
});

const pageCount = computed(() => {
  return Math.ceil(users.value.length / itemsPerPage.value);
});

// Rafraîchir les utilisateurs assignés lors du changement de module
watch(selectedModuleId, (newModuleId) => {
  if (newModuleId) {
    fetchAssignedUsers();
  } else {
    users.value.forEach((user) => (user.assigned = false));
  }
});

// Récupérer les données au montage du composant
onMounted(() => {
  fetchUsers();
  fetchModulesList();
});
</script>

<style scoped>
.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}
label {
  display: block;
  margin-bottom: 10px;
  font-weight: bold;
}
select {
  width: 100%;
  padding: 10px;
  margin-bottom: 20px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
.btn-add {
  padding: 10px 20px;
  background-color: #608b84;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>
