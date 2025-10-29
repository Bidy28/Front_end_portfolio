<template>
  <Container title="Permission" type="long">
    <div>
      <button class="btn btn-add" @click="importPermissions">Importer</button>

      <div
        v-if="isAddModalVisible || isEditModalVisible || isAssignModalVisible"
        class="modal-overlay"
      ></div>

      <div v-if="isAddModalVisible" class="modal">
        <h3>Ajouter une Permission</h3>
        <label for="permission-name">Nom:</label>
        <input
          id="permission-name"
          type="text"
          v-model="newPermission.name"
          placeholder="Nom de la permission"
        />

        <label for="permission-description">Description:</label>
        <input
          id="permission-description"
          type="text"
          v-model="newPermission.description"
          placeholder="Description de la permission"
        />

        <button class="btn btn-add" @click="addPermission">Ajouter</button>
        <button class="btn btn-cancel" @click="isAddModalVisible = false">
          Annuler
        </button>
      </div>

      <!-- Modal de modification -->
      <div v-if="isEditModalVisible" class="modal">
        <h3>Modifier la Permission</h3>

        <label for="edit-permission-description">Description:</label>
        <input
          id="edit-permission-description"
          type="text"
          v-model="selectedPermission.description"
          placeholder="Description de la permission"
        />

        <button class="btn btn-edit" @click="updatePermission">Modifier</button>
        <button class="btn btn-cancel" @click="isEditModalVisible = false">
          Annuler
        </button>
      </div>

      <v-toolbar color="primary" flat>
        <v-text-field
          v-model="search"
          hide-details
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          class=" ml-5 text-black"
          placeholder="Rechercher ..."
        ></v-text-field>
        <v-spacer></v-spacer>
      </v-toolbar>

      <div>
        <v-data-table
          :search="search"
          height="70vh"
          fixed-header
          :items-per-page="itemsPerPage"
          :headers="headers"
          :items="permission"
          hide-default-footer
        >
          <template v-slot:item.actions="{ item }">
            <v-avatar
              size="40"
              class="btn-edit"
              @click="editPermission(item)"
            >
              <v-icon>mdi-pencil</v-icon>
              <!-- Icône pour modifier -->
            </v-avatar>
            <v-avatar
              size="40"
              class="btn-delete"
              @click="deletePermission(item.id)"
            >
              <v-icon>mdi-delete</v-icon>
            </v-avatar>
          </template>
        </v-data-table>
      </div>
    </div>
  </Container>
</template>

<script setup>
import Container from "@/components/Container/Container.vue";
import { ref, onMounted , computed } from "vue";
import { useI18n } from "vue-i18n";
import { Get, Post, Put, Delete, showMessage } from "../../http";
import { fetchRoles } from "../../constantes/fonction"; // Assurez-vous que le chemin est correct

const { t } = useI18n();
const itemsPerPage = ref(100);
const headers = [
  { title: t("Name"), key: "description" },
  { title: t("Clé"), key: "name" },
  { title: t("actions"), key: "actions", sortable: false },
];

const permission = ref([]);
const newPermission = ref({ name: "", description: "" });
const selectedPermission = ref(null);
const selectedPermissionId = ref(null);
const isAddModalVisible = ref(false);
const isEditModalVisible = ref(false);
const isAssignModalVisible = ref(false);
const rolesList = ref([]);
const selectedRoles = ref([]);
const search = ref("");

const filteredPermission = computed(() => {
  const searchValue = search.value.trim().toLowerCase();
  if (!searchValue) return permission.value;

  return permission.value.filter(
    (perm) =>
      perm.name.toLowerCase().includes(searchValue) ||
      perm.description.toLowerCase().includes(searchValue)
  );
});

// Fonction pour récupérer les permissions
const fetchPermission = async () => {
  try {
    const response = await Get({ url: `/permission` });
    // console.log("Réponse de l'API:", response);

    if (Array.isArray(response.data.permissions)) {
      permission.value = response.data.permissions;
    } else {
      console.error(
        "Les permissions récupérées ne sont pas sous forme de tableau"
      );
      permission.value = [];
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des permissions:", error);
    permission.value = [];
  }
};

// Fonction pour l'importation des permissions
const importPermissions = async () => {
  try {
    const response = await Post({
      url: "/import-permissions",
    });
    if (response.status === 200) {
      showMessage("Permissions importées avec succès.", "success");
      await fetchPermission();
    } else {
      showMessage("Erreur lors de l'importation des permissions.", "error");
    }
  } catch (error) {
    console.error(
      "Erreur lors de l'importation des permissions:",
      error.response?.data || error
    );
  }
};

// Fonction pour récupérer les rôles
const fetchRolesList = async () => {
  try {
    const response = await fetchRoles();
    rolesList.value = response; // Mettre à jour la liste des rôles
  } catch (error) {
    console.error("Erreur lors de la récupération des rôles:", error);
  }
};

// Fonction pour récupérer les rôles assignés à une permission
const fetchAssignedRoles = async (permissionId) => {
  try {
    const response = await Get({ url: `/permissions/${permissionId}/roles` });
    selectedRoles.value = response.data.role_ids || []; // Assurez-vous que le champ correspond à votre réponse API
  } catch (error) {
    console.error("Erreur lors de la récupération des rôles assignés:", error);
  }
};

// Fonction pour ouvrir le modal d'assignation
const openAssignModal = async (permissionId) => {
  selectedPermissionId.value = permissionId; // Capturer l'ID de la permission sélectionnée
  await fetchRolesList();
  await fetchAssignedRoles(permissionId); // Récupérer les rôles déjà assignés
  isAssignModalVisible.value = true;
};

const editPermission = (item) => {
  selectedPermission.value = { ...item }; // Remplir selectedPermission avec l'item actuel
  isEditModalVisible.value = true;
};

const addPermission = async () => {
  try {
    const response = await Post({
      url: `/permission`,
      data: newPermission.value,
    });
    if (response.status === 200) {
      showMessage("Permission ajoutée avec succès.", "success");
      permission.value.push(response.data);
      newPermission.value = { name: "", description: "" };
      isAddModalVisible.value = false;
      await fetchPermission();
    } else {
      showMessage("Erreur lors de l'ajout de la permission.", "error");
    }
  } catch (error) {
    console.error(
      "Erreur lors de l'ajout de la permission:",
      error.response?.data || error
    );
  }
};

const updatePermission = async () => {
  try {
    const response = await Put({
      url: `/permission/${selectedPermission.value.id}`,
      data: selectedPermission.value,
    });
    if (response.status === 200) {
      showMessage("Permission modifiée avec succès.", "success");

      const index = permission.value.findIndex(
        (perm) => perm.id === selectedPermission.value.id
      );
      if (index !== -1) {
        permission.value[index] = response.data.permission;
      }

      isEditModalVisible.value = false;
    } else {
      showMessage("Erreur lors de la modification de la permission.", "error");
    }
  } catch (error) {
    console.error(
      "Erreur lors de la mise à jour de la permission:",
      error.response?.data || error
    );
  }
};

const deletePermission = async (permissionId) => {
  try {
    const response = await Delete({ url: `/permission/${permissionId}` });

    if (response.status === 200) {
      showMessage("Permission supprimée avec succès.", "success");
      permission.value = permission.value.filter(
        (perm) => perm.id !== permissionId
      );
      await fetchPermission();
    } else {
      showMessage("Erreur lors de la suppression de la permission.", "error");
    }
  } catch (error) {
    console.error(
      "Erreur lors de la suppression de la permission:",
      error.response?.data || error
    );
    showMessage("Erreur lors de la suppression de la permission.", "error");
  }
};

const assignPermissions = async () => {
  try {
    let roleIds;
    if (selectedRoles.value.length === 0) {
      const confirmation = confirm(
        "Vous êtes sur le point de désassigner tous les rôles. Voulez-vous continuer ?"
      );
      if (!confirmation) return;
      roleIds = [];
    } else {
      roleIds = selectedRoles.value;
    }

    const response = await Post({
      url: `/permissions/${selectedPermissionId.value}/assign-roles`,
      data: { role_ids: roleIds },
    });

    if (response.status === 200) {
      showMessage("Rôles assignés avec succès.", "success");
      isAssignModalVisible.value = false;
    } else {
      showMessage("Erreur lors de l'assignation des rôles.", "error");
    }
  } catch (error) {
    console.error(
      "Erreur lors de l'assignation des rôles:",
      error.response?.data || error
    );
    showMessage("Erreur lors de l'assignation des rôles.", "error");
  }
};

onMounted(() => {
  fetchPermission();
});
</script>
<style scoped>
.modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: #ffffff;
  padding: 20px;
  border-radius: 8px; /* Arrondir les coins */
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.3); /* Ombre plus douce */
  z-index: 1000;
  max-width: 400px; /* Largeur maximale du modal */
  width: 90%; /* Largeur adaptable pour les écrans plus petits */
  transition: all 0.3s ease; /* Transition douce pour l'apparition */
}

.modal h3 {
  margin-bottom: 15px; /* Espace entre le titre et le contenu */
  font-size: 1.5em; /* Taille du titre */
  text-align: center; /* Centrer le titre */
  color: #333; /* Couleur du texte du titre */
}

.modal input[type="text"] {
  width: 100%; /* Largeur totale pour les champs de texte */
  padding: 10px; /* Padding interne */
  margin-bottom: 15px; /* Espace entre les champs de texte */
  border: 1px solid #ccc; /* Bordure grise */
  border-radius: 4px; /* Arrondir les bords */
}

.checkbox-group {
  margin-top: 15px; /* Espacement au-dessus de chaque groupe de cases à cocher */
}

.checkbox-label {
  display: flex; /* Utiliser flexbox pour aligner les cases à cocher et le texte */
  align-items: center; /* Alignement vertical centré */
  margin: 5px 0; /* Espacement entre les lignes */
}

.checkbox-input {
  margin-right: 10px; /* Espace entre la case à cocher et le texte */
}

.btn {
  padding: 10px 15px; /* Augmenter le padding des boutons */
  margin: 5px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  border-radius: 4px; /* Arrondir les bords des boutons */
  transition:
    background-color 0.3s,
    transform 0.2s; /* Ajout d'une transition */
}

.btn-add {
  background-color: #608b84;
  color: white;
}

.btn-add:hover {
  background-color: #45a049; /* Couleur au survol */
  transform: scale(1.05); /* Agrandir légèrement au survol */
}

.btn-edit {
  background-color: #2196f3; /* Couleur bleue pour le bouton Modifier */
  color: white;
}

.btn-edit:hover {
  background-color: #1976d2; /* Couleur au survol */
  transform: scale(1.05); /* Agrandir légèrement au survol */
}

.btn-delete {
  background-color: #f44336; /* Couleur rouge pour le bouton Supprimer */
  color: white;
}

.btn-delete:hover {
  background-color: #e53935; /* Couleur au survol */
  transform: scale(1.05); /* Agrandir légèrement au survol */
}

.btn-cancel {
  background-color: #f44336;
  color: white;
}

.btn-cancel:hover {
  background-color: #e53935; /* Couleur au survol */
  transform: scale(1.05); /* Agrandir légèrement au survol */
}

/* Fond semi-transparent derrière le modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5); /* Fond sombre semi-transparent */
  z-index: 999; /* Placer derrière le modal */
}
</style>
