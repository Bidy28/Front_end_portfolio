<script setup>
import { ref, onMounted, computed, useTemplateRef } from "vue";
import { useI18n } from "vue-i18n";
import Container from "@/components/Container/Container.vue";
import AjouterUser from "@/components/Modal/AjouterUser.vue";
import { Get, Post, Put, Delete, showMessage } from "../../http";
import ModifierUser from "../../components/Modal/ModifierUser.vue";

const { t } = useI18n();
const search = ref("");
const ajoutUserRef = useTemplateRef("ajoutref");
const editUserRef = useTemplateRef("editref");

const itemsPerPage = ref(100);
const headers = [
  { title: t("Name"), key: "name" },
  { title: "Email", key: "email" },
  { title: "Role", key: "role" },
  { title: t("actions"), key: "actions", sortable: false },
];

const users = ref([]);
const selectedUser = ref(null);
const isEditModalVisible = ref(false);
const isAssignModalVisible = ref(false);
const availableRoles = ref([]);
const selectedRole = ref("");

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

const fetchAvailableRoles = async () => {
  try {
    const response = await Get({
      url: `/roles`,
    });
    availableRoles.value = response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des rôles:", error);
  }
};

const openAssignRoleModal = (user) => {
  selectedUser.value = user;

  if (user.roles.length > 0) {
    selectedRole.value = user.roles[0].id; // On prend le premier rôle trouvé
  } else {
    selectedRole.value = "";
  }

  isAssignModalVisible.value = true;
};

const assignRoleToUser = async () => {
  try {
    if (!selectedRole.value) {
      console.error("Aucun rôle sélectionné.");
      return;
    }

    const role = availableRoles.value.find((r) => r.id === selectedRole.value); // Trouver le rôle par ID

    if (!selectedUser.value || !role) {
      console.error("Utilisateur ou rôle non trouvé.");
      return;
    }

    const response = await Post({
      url: `/assign-role`,
      data: {
        user_id: selectedUser.value.id,
        role_id: role.id,
      },
    });

    if (response.status === 200) {
      showMessage("Rôle assigné avec succès.", "success");
    }

    isAssignModalVisible.value = false;
    selectedUser.value = null;
    selectedRole.value = "";
    await fetchUsers();
  } catch (error) {
    console.error(
      "Erreur lors de l'assignation du rôle :",
      error.response?.data || error
    );
    showMessage("Erreur lors de l'assignation du rôle.", "error");
  }
};

const filteredUsers = computed(() => {
  if (!search.value) {
    return users.value;
  }
  const searchTerm = search.value.toLowerCase();
  return users.value.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm)
  );
});

const openEditModal = (user) => {
  selectedUser.value = { ...user };
  isEditModalVisible.value = true;
};

const updateUser = async (form) => {
  try {
    const response = await Post({
      url: `/modifier/utilisateur`,
      data: {
        id: form.id,
        name: form.name,
        email: form.email,
      },
    });

    if (response.status === 200) {
      showMessage("Utilisateur modifié avec succès.", "success");
      await fetchUsers();
    } else {
      showMessage("Erreur lors de la modification de l'utilisateur.", "error");
    }
  } catch (error) {
    console.log(error);
    showMessage("Erreur lors de la modification de l'utilisateur.", "error");
  }
};

const deleteUser = async (userId) => {
  try {
    const response = await Delete({
      url: `/users/${userId}`,
    });

    if (response.status === 200) {
      showMessage("Utilisateur supprimé avec succès.", "success");
      await fetchUsers();
    } else {
      console.error(
        "Erreur de suppression :",
        response.data?.error || "Une erreur s'est produite"
      );
      showMessage("Erreur lors de la suppression de l'utilisateur.", "error");
    }
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.error("Session expirée, veuillez vous reconnecter.");
      showMessage("Session expirée, veuillez vous reconnecter.", "error");
    } else {
      console.error(
        "Erreur lors de la suppression de l'utilisateur:",
        error.response?.data || error
      );
      showMessage("Erreur lors de la suppression de l'utilisateur.", "error");
    }
  }
};

const addUser = async (form) => {
  try {
    const response = await Post({
      url: `ajouter/utilisateur`,
      data: {
        name:form.name,
        email: form.email,
        password: form.password, 
      },
    });
    if (response.status === 200) {
      showMessage(t("Utilisateur ajouté avec succès"), "success");
      await fetchUsers();
    } else {
      showMessage(t("Erreur lors de l'ajout de l'utilisateur"), "error");
    }
  } catch (error) {
    console.log(error);
  }
};

const showUser = (user = null) => {
  if (ajoutUserRef.value) {
    ajoutUserRef.value.showMine(user); 
    console.log(ajoutUserRef.value);
  }
};

const modifUser = (user = null) => {
  if (editUserRef.value) {
    editUserRef.value.showMineModif(user);
  }
};
onMounted(() => {
  fetchUsers();
  fetchAvailableRoles();
});
</script>

<template>
  <Container>
    <v-toolbar color="primary">
      <v-toolbar-title>Lites de tous les utilisateurs actifs</v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn @click="showUser()" variant="outlined">
        <v-icon>mdi-account-plus</v-icon>
        Ajouter un nouveau utilisateur
      </v-btn>
    </v-toolbar>
    <v-toolbar color="white">
      <v-text-field
        v-model="search"
        variant="outlined"
        class="mr-10 text-black pt-5 search-field"
        prepend-inner-icon="mdi-magnify"
        placeholder="Rechercher ..."
      ></v-text-field>
    </v-toolbar>

    <v-data-table
      :search="search"
      fixed-header
      :items-per-page="itemsPerPage"
      :headers="headers"
      :items="filteredUsers"
      flat
      hide-default-footer
      no-data-text="Aucun utilisateurs disponible"
    >
      <template v-slot:item.role="{ item }">
        {{
          item.roles.length > 0
            ? item.roles.map((role) => role.name).join(", ")
            : "Aucun rôle"
        }}
      </template>
      <template v-slot:item.actions="{ item }">
        <v-avatar
          style="cursor: pointer; margin-right: 10px"
          :color="'blue'"
          size="25"
          title="Modifier"
          @click="modifUser(item)"
        >
          <v-icon>mdi-pencil</v-icon>
        </v-avatar>
        <v-avatar
          style="cursor: pointer; margin-right: 10px"
          :color="'red'"
          size="25"
          title="Supprimer"
          @click="deleteUser(item.id)"
        >
          <v-icon>mdi-delete</v-icon>
        </v-avatar>
        <v-avatar
          style="cursor: pointer"
          :color="'green'"
          size="25"
          title="Attribuer un rôle"
          @click="openAssignRoleModal(item)"
        >
          <v-icon>mdi-account-box-multiple-outline</v-icon>
        </v-avatar>
      </template>
    </v-data-table>

    <AjouterUser :user="selectedUser" ref="ajoutref" @save="addUser"></AjouterUser>
    <ModifierUser :user="selectedUser" ref="editref" @save="updateUser"></ModifierUser>
    <div v-if="isAssignModalVisible" class="modal">
      <div class="modal-content">
        <h3>Assigner un Rôle à {{ selectedUser?.name }}</h3>
        <label for="role-select">Sélectionnez un Rôle:</label>
        <select v-model="selectedRole" id="role-select">
          <option value="" disabled>Sélectionnez un rôle</option>
          <option
            v-for="role in availableRoles"
            :key="role.id"
            :value="role.id"
          >
            {{ role.name }}
          </option>
        </select>
        <div class="modal-actions">
          <button class="btn btn-assign" @click="assignRoleToUser">
            Assigner
          </button>
          <button class="btn btn-cancel" @click="isAssignModalVisible = false">
            Annuler
          </button>
        </div>
      </div>
    </div>
  </Container>
</template>

<style scoped>
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5); 
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease-out;
}

/* Animation d'apparition */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* Contenu du modal */
.modal-content {
  background: #fff; /* Fond blanc */
  border-radius: 10px; /* Bordures arrondies */
  padding: 20px;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2); /* Ombre douce */
  animation: slideIn 0.4s ease-out;
  transform: translateY(0);
}

/* Animation d'apparition du contenu */
@keyframes slideIn {
  from {
    transform: translateY(-20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Actions du modal */
.modal-actions {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* Bouton "Assigner" */
.btn-assign {
  background-color: #607D8B;
  color: white;
  border: none;
  padding: 10px 15px;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
}

.btn-assign:hover {
  background-color: #607D8B;
}

/* Bouton "Annuler" */
.btn-cancel {
  background-color: #B00020;
  color: white;
  border: none;
  padding: 10px 15px;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
}

.btn-cancel:hover {
  background-color: #d32f2f;
}

/* Titre du modal */
.modal-content h3 {
  margin-bottom: 20px;
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;
}

.modal-content select {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  margin-top: 10px;
  font-size: 1rem;
  background: #f9f9f9;
}

.search-field {
  max-width: 300px; /* Ajustez cette valeur selon vos besoins */
}
</style>
