<script setup>
import Container from "@/components/Container/Container.vue";
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { Get, Post, Put, Delete, showMessage } from "../../http";

const { t } = useI18n();
const search = ref("");
const itemsPerPage = ref(10);
const headers = [
  { title: t("Name"), key: "name" },
  { title: t("actions"), key: "actions", sortable: false },
];

const roles = ref([]);
const newRole = ref({ name: "" });
const selectedRole = ref(null);
const isAddModalVisible = ref(false);
const isEditModalVisible = ref(false);
let successMessage = ref("");
const fetchRoles = async () => {
  try {
    const response = await Get({
      url: `/roles`,
    });
    roles.value = response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des rôles:", error);
  }
};

const addRole = async () => {
  try {
    const response = await Post({
      url: `/roles`,
      data: newRole.value,
    });
    if (response.status === 200) {
      showMessage("Rôle ajouté avec succès.", "success");
      roles.value.push(response.data);
      newRole.value = { name: "" };
      isAddModalVisible.value = false;
    } else {
      showMessage("Erreur lors de l'ajout du role.", "error");
    }
  } catch (error) {
    console.error(
      "Erreur lors de l'ajout du rôle:",
      error.response?.data || error
    );
  }
};

const updateRole = async () => {
  try {
    const response = await Put({
      url: `/roles/${selectedRole.value.id}`,
      data: selectedRole.value,
    });
    if (response.status === 200) {
      showMessage("Rôle modifié avec succès.", "success");
      const index = roles.value.findIndex(
        (role) => role.id === selectedRole.value.id
      );
      if (index !== -1) {
        roles.value[index] = response.data;
      }
      isEditModalVisible.value = false;
    } else {
      showMessage("Erreur lors de la modification du role.", "error");
    }
  } catch (error) {
    console.error(
      "Erreur lors de la mise à jour du rôle:",
      error.response?.data || error
    );
  }
};
const deleteRole = async (roleId) => {
  try {
    const response = await Delete({
      url: `/roles/${roleId}`,
    });

    if (response.status === 200) {
      showMessage("Rôle supprimé avec succès.", "success");
      // Met à jour la liste des rôles après suppression
      roles.value = roles.value.filter((role) => role.id !== roleId);
    } else {
      showMessage("Erreur lors de la suppression du rôle.", "error");
    }
  } catch (error) {
    console.error(
      "Erreur lors de la suppression du rôle:",
      error.response?.data || error
    );
    showMessage("Erreur lors de la suppression du rôle.", "error");
  }
};

// Ajout de la méthode selectRole
const selectRole = (role) => {
  selectedRole.value = role;
  isEditModalVisible.value = true;
};

onMounted(() => {
  fetchRoles();
});
</script>

<template>
  <Container title="role.title">
    <div>
      <button class="btn btn-add" @click="isAddModalVisible = true">
        Ajouter un Rôle
      </button>
      <!-- Modal pour ajouter un rôle -->
      <div v-if="isAddModalVisible" class="modal">
        <h3>Ajouter un Rôle</h3>
        <label for="role-name">Nom:</label>
        <input
          id="role-name"
          type="text"
          v-model="newRole.name"
          placeholder="Nom du rôle"
        />
        <button class="btn btn-add" @click="addRole">Ajouter</button>
        <button class="btn btn-cancel" @click="isAddModalVisible = false">
          Annuler
        </button>
      </div>

      <div v-if="isEditModalVisible" class="modal">
        <h3>Modifier le Rôle</h3>
        <label for="edit-role-name">Nom:</label>
        <input
          id="edit-role-name"
          type="text"
          v-model="selectedRole.name"
          placeholder="Nom du rôle"
        />
        <button class="btn btn-edit" @click="updateRole">Modifier</button>
        <button class="btn btn-cancel" @click="isEditModalVisible = false">
          Annuler
        </button>
      </div>
    </div>

    <v-data-table
      height="75vh"
      fixed-header
      :items-per-page="itemsPerPage"
      class="elevation-1"
      :headers="headers"
      :items="roles"
      hide-default-footer
    >
      <template v-slot:item.actions="{ item }">
        <v-avatar
          size="40"
          class="elevation-5 btn-edit"
          @click="selectRole(item)"
        >
          <v-icon>mdi-pencil</v-icon>
          <!-- Icône pour modifier -->
        </v-avatar>
        <v-avatar
          size="40"
          class="elevation-5 btn-delete"
          @click="deleteRole(item.id)"
        >
          <v-icon>mdi-delete</v-icon>
          <!-- Icône pour supprimer -->
        </v-avatar>
      </template>
    </v-data-table>
  </Container>
</template>

<style scoped>
.modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: white;
  padding: 20px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.modal input {
  display: block;
  margin: 10px 0;
  padding: 8px;
  width: 100%;
  box-sizing: border-box;
}

.btn {
  padding: 5px 10px;
  margin: 5px;
  border: none;
  cursor: pointer;
  font-size: 14px;
}

.btn-add {
  background-color: #608b84;
  color: white;
}

.btn-cancel {
  background-color: #f44336;
  color: white;
}

.btn-edit {
  background-color: #2196f3;
  color: white;
}

.btn-delete {
  background-color: #f44336;
  color: white;
}
</style>
