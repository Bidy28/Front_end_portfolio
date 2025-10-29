<script setup>
import { ref, onMounted, computed , useTemplateRef } from "vue";
import { useI18n } from "vue-i18n";
import Container from "@/components/Container/Container.vue";
import { Get, Post, showMessage, formatDate } from "../../http";
import AjouterMembre from "@/components/Modal/AjouterMembre.vue";

const { t } = useI18n();
const search = ref("");
const itemsPerPage = ref(100);
const headers = [
  { title: t("Name"), key: "name" },
  { title: "Email", key: "email" },
  { title: "Role", key: "roles" },
  { title: "Poste", key: "poste" },
  { title: "Date d'embauche", key: "date_embauche" },
  { title: "Date d'adhésion", key: "date_adhesion" },
  { title: "Actions", key: "actions", sortable: false },
];

const users = ref([]);
const isInfoModalVisible = ref(false);
const isAddMemberModalVisible = ref(false);
const isInfoModalMultipleVisible = ref(false);
const isDeleteModalMultipleVisible = ref(false);
const selectedUser = ref(null);
const isImportModalVisible = ref(false);
const selectedMembers = ref([]);
const isModaldeleteVisible = ref(false);



const ajoutref = useTemplateRef("ajoutref");


const newMember = ref({
  name: "",
  email: "",
  password: "",
  role: "",
  dateAdhesion: "",
  dateEmbauche: "",
  poste: "",
});

const dateEmbauche = ref("");
const poste = ref("");
const loading = ref(false);
const successMessage = ref("");
const visible = ref(false);
const dateAdhesion = ref("");
const roles = ref([]);
const postemult = ref("");
const dateEmbauchemult = ref("");
const dateAdhesionmult = ref("");

const fetchUsers = async () => {
  try {
    const response = await Get({
      url: `/membres`,
    });
    console.log("membres", response.data);
    if (response.status === 200) {
      users.value = response.data.map((user) => ({
        ...user,
      }));

      console.log("users", users.value);
    } else {
      console.log(response);
    }
  } catch (error) {
    console.log(error);
  }
};

const ajouterinformationmultiple = async () => {
  try {
    if (selectedMembers.value.length === 0) {
      showMessage("Veuillez sélectionner des membres.", "error");
      return;
    }
    const response = await Post({
      url: `/ajouterinformationmultiple`,
      data: {
        selectedMembers: selectedMembers.value,
        poste: postemult.value,
        date_embauche: dateEmbauchemult.value,
        date_adhesion: dateAdhesionmult.value,
      },
    });

    if (response.status === 200) {
      showMessage("Informations ajoutées avec succès.", "success");
      isInfoModalMultipleVisible.value = false;
      await fetchUsers();
    } else {
      showMessage("Erreur lors de l'ajout des informations.", "error");
    }
  } catch (error) {
    console.log(error);
    showMessage("Erreur lors de l'ajout des informations.", "error");
  }
};

const fetchRoles = async () => {
  try {
    const response = await Get({
      url: `/roles`,
    });
    if (response.status === 200) {
      roles.value = response.data;
    } else {
      console.log(response);
    }
  } catch (error) {
    console.log(error);
  }
};

const openAddMemberModal = () => {
  newMember.value = {
    name: "",
    email: "",
    password: "",
    role: "",
    dateAdhesion: "",
    dateEmbauche: "",
    poste: "",
  };
  isAddMemberModalVisible.value = true;
};

const openImportModal = () => {
  isImportModalVisible.value = true;
};

const fermerImport = () => {
  isImportModalVisible.value = false;
};


const openInfoModal = (user) => {
  selectedUser.value = user;
  dateEmbauche.value = "";
  poste.value = "";
  isInfoModalVisible.value = true;
};

const ouvrirInfoModalMultiple = () => {
  dateEmbauchemult.value = "";
  postemult.value = "";
  dateAdhesionmult.value = "";
  isInfoModalMultipleVisible.value = true;
};

const openDeleteModal = (user) => {
  selectedUser.value = user;
  isModaldeleteVisible.value = true;
};

const openDeleteModalMultiple = () => {
  isDeleteModalMultipleVisible.value = true;
};

const saveProfileInfo = async () => {
  try {
    const response = await Post({
      url: `/profil`,
      data: {
        id_user: selectedUser.value.id,
        poste: poste.value,
        date_embauche: dateEmbauche.value,
        date_adhesion: dateAdhesion.value,
      },
    });

    if (response.status === 200) {
      showMessage("Informations ajoutées avec succès.", "success");
      isInfoModalVisible.value = false;
      await fetchUsers();
    } else {
      showMessage("Erreur lors de l'ajout des informations.", "error");
    }
  } catch (error) {
    console.log(error);
    showMessage("Erreur lors de l'ajout des informations.", "error");
  }
};

const filteredUsers = computed(() => {
  const searchTerm = search.value.trim().toLowerCase();
  if (!searchTerm) return users.value;
  return users.value.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm)
  );
});

const supprimerMembre = async () => {
  try {
    const response = await Post({
      url: `/supprimer/membre`,
      data: {
        userId: selectedUser.value.id,
      },
    });

    if (response.status === 200) {
      showMessage("Membre supprimé avec succès.", "success");
      isModaldeleteVisible.value = false;
      await fetchUsers();
    } else {
      showMessage("Erreur lors de la suppression du membre.", "error");
    }
  } catch (error) {
    console.log(error);
    showMessage("Erreur lors de la suppression du membre.", "error");
  }
};

const supprimerMembreMultiple = async () => {
  try {
    if (selectedMembers.value.length === 0) {
      showMessage("Veuillez sélectionner des membres à supprimer.", "error");
      return;
    }
    const response = await Post({
      url: `/supprimer/membre/multiple`,
      data: {
        selectedMembers: selectedMembers.value,
      },
    });

    if (response.status === 200) {
      showMessage("Membres supprimés avec succès.", "success");
      isDeleteModalMultipleVisible.value = false;
      await fetchUsers();
    } else {
      showMessage("Erreur lors de la suppression des membres.", "error");
    }
  } catch (error) {
    console.log(error);
    showMessage("Erreur lors de la suppression des membres.", "error");
  }
};

// import CSV

const selectedFile = ref(null);

const handleFileSelection = (event) => {
  const file = event.target.files[0];
  if (file && file.type === "text/csv") {
    selectedFile.value = file;
  } else {
    showMessage("Veuillez sélectionner un fichier CSV valide.", "error");
    selectedFile.value = null;
  }
};

const importerCSV = async () => {
  if (!selectedFile.value) {
    showMessage("Veuillez sélectionner un fichier CSV.", "error");
    return;
  }

  const formData = new FormData();
  formData.append("csv_file", selectedFile.value);

  try {
    const response = await Post({
      url: "/import",
      data: formData,
    });

    if (response.status === 200) {
      showMessage("Fichier importé avec succès.", "success");
      selectedFile.value = null;
      isImportModalVisible.value = false;
      await fetchUsers();
    } else {
      showMessage("Erreur lors de l'importation du fichier.", "error");
    }
  } catch (error) {
    console.error(error);
    showMessage("Une erreur s'est produite lors de l'importation.", "error");
  }
};

const showModalAjout = () => {
  if(ajoutref.value) {
    ajoutref.value.showMine();
  }
};

onMounted(() => {
  fetchUsers();
  fetchRoles();
});
</script>
<template>
  <Container>
    <div class="bouton">
      <v-btn
        color="primary"
        @click="showModalAjout"
        class="mb-5"
        style="width: auto; max-width: 200px"
      >
        <v-icon left>mdi-account-plus</v-icon>
        Ajouter Membre
      </v-btn>

      <v-btn
        color="primary"
        @click="openImportModal"
        class="mb-5"
        style="width: auto; max-width: 200px"
      >
        <v-icon left>mdi-account-plus</v-icon>
        Importer Membre
      </v-btn>
    </div>

    <v-toolbar color="primary">
      <v-toolbar-title> Liste des membres </v-toolbar-title>
      <v-text-field
        v-model="search"
        variant="outlined"
        class="mr-10 text-black"
        prepend-inner-icon="mdi-magnify"
        placeholder="Rechercher ..."
      ></v-text-field>
    </v-toolbar>
    <v-toolbar color="white">
      <v-btn
        color="primary"
        @click="ouvrirInfoModalMultiple"
        style="width: auto; max-width: 200px"
        v-if="selectedMembers.length > 0"
      >
        <v-icon left>mdi-plus</v-icon>
        Ajouter informations
      </v-btn>
      <v-btn
        color="red"
        @click="openDeleteModalMultiple"
        style="width: auto; max-width: 200px; margin-left: 100px"
        v-if="selectedMembers.length > 0"
      >
        <v-icon left>mdi-delete</v-icon>
        Supprimer les membres sélectionnés
      </v-btn>
    </v-toolbar>

    <v-data-table
      :search="search"
      fixed-header
      :items-per-page="itemsPerPage"
      :headers="headers"
      :items="filteredUsers"
      flat
      hide-default-footer
      show-select
      v-model="selectedMembers"
    >
      <template v-slot:item.poste="{ item }">
        {{ item.poste ? item.poste : "Non spécifié" }}
      </template>

      <template v-slot:item.actions="{ item }">
        <v-avatar
          class="btn-add mr-2"
          :color="'secondary'"
          size="40"
          @click="openInfoModal(item)"
        >
          <v-icon>mdi-plus</v-icon>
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
      <template v-slot:item.date_adhesion="{ item }">
        {{
          item.date_adhesion ? formatDate(item.date_adhesion) : "Non spécifié"
        }}
      </template>
      <template v-slot:item.date_embauche="{ item }">
        {{
          item.date_embauche ? formatDate(item.date_embauche) : "Non spécifié"
        }}
      </template>
    </v-data-table>

    <AjouterMembre @fetchmembre="fetchUsers" ref="ajoutref"></AjouterMembre>

    <!-- Modal: Information -->
    <div v-if="isInfoModalVisible" class="modal">
      <div class="modal-content">
        <h3>Ajouter des informations pour {{ selectedUser?.name }}</h3>
        <label for="poste">Poste:</label>
        <input
          type="text"
          v-model="poste"
          id="poste"
          placeholder="Poste occupé"
        />

        <label for="date-embauche">Date d'embauche:</label>
        <input type="date" v-model="dateEmbauche" id="date-embauche" />

        <label for="date-adhesion">Date d'Adhésion:</label>
        <input type="date" v-model="dateAdhesion" id="date-adhesion" />

        <div class="modal-actions">
          <button class="btn btn-assign mr-5" @click="saveProfileInfo">
            Enregistrer
          </button>
          <button class="btn btn-cancel" @click="isInfoModalVisible = false">
            Annuler
          </button>
        </div>
      </div>
    </div>

    <!-- Modal: Information multiple -->
    <div v-if="isInfoModalMultipleVisible" class="modal">
      <div class="modal-content">
        <label for="poste">Poste:</label>
        <input
          type="text"
          v-model="postemult"
          id="poste"
          placeholder="Poste occupé"
        />

        <label for="date-embauche">Date d'embauche:</label>
        <input type="date" v-model="dateEmbauchemult" id="date-embauche" />

        <label for="date-adhesion">Date d'Adhésion:</label>
        <input type="date" v-model="dateAdhesionmult" id="date-adhesion" />

        <div class="modal-actions">
          <button
            class="btn btn-assign mr-5"
            @click="ajouterinformationmultiple"
          >
            Enregistrer
          </button>
          <button
            class="btn btn-cancel"
            @click="isInfoModalMultipleVisible = false"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>

    <!-- Modal: Import CSV -->
    <div v-if="isImportModalVisible" class="modal">
      <div class="modal-content">
        <h2 class="text-center mb-5">Importer les utilisateurs en CSV</h2>
        <div class="d-flex flex-column align-center">
          <div class="file-input-container mb-4">
            <input
              id="file-upload"
              type="file"
              class="file-input"
              accept=".csv"
              @change="handleFileSelection"
            />
          </div>
          <div class="bouton">
            <button class="large-button mr-2" @click="importerCSV">
              Importer
            </button>
            <button class="large-button-anuler" @click="fermerImport">
              Annuler
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- modal delete -->
    <div v-if="isModaldeleteVisible" class="modal">
      <div class="modal-content">
        Voulez vous vraiment supprimer
        <strong> {{ selectedUser?.name }} </strong> parmis les membres ?
        <div class="d-flex flex-column align-center">
          <div class="bouton">
            <button class="large-button mr-2" @click="supprimerMembre">
              oui
            </button>
            <button
              class="large-button-anuler"
              @click="isModaldeleteVisible = false"
            >
              non
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Delete Multiple -->
    <div v-if="isDeleteModalMultipleVisible" class="modal">
      <div class="modal-content">
        Voulez-vous vraiment supprimer les membres sélectionnés ?
        <div class="d-flex flex-column align-center">
          <div class="bouton">
            <button class="large-button mr-2" @click="supprimerMembreMultiple">
              oui
            </button>
            <button
              class="large-button-anuler"
              @click="isDeleteModalMultipleVisible = false"
            >
              non
            </button>
          </div>
        </div>
      </div>
    </div>
  </Container>
</template>

<style scoped>
.bouton {
  display: flex;
  justify-content: space-between;
}
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 20px;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  align-items: center;
}

h2 {
  text-align: center;
  margin-bottom: 15px;
  font-size: 18px;
  color: #333;
}

.form-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  width: 100%;
}

.form-group {
  display: flex;
  flex-direction: column;
}

label {
  font-size: 14px;
  color: #555;
  margin-bottom: 5px;
  display: block;
}

input,
select {
  width: 100%;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

input:focus,
select:focus {
  border-color: #4caf50;
  outline: none;
}

.toggle-password {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
  color: #888;
}

.modal-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
}

.btn {
  padding: 8px 16px;
  font-size: 14px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-assign {
  background-color: #607d8b;
  color: white;
}

.btn-cancel {
  background-color: #b00020;
  color: white;
}

.btn:hover {
  opacity: 0.9;
}

/* Import */

.text-center {
  text-align: center;
}

.mb-4 {
  margin-bottom: 1rem;
}

.mb-5 {
  margin-bottom: 1.5rem;
}

.d-flex {
  display: flex;
}

.flex-column {
  flex-direction: column;
}

.align-center {
  align-items: center;
}

.file-input-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.file-label {
  display: block;
  font-size: 18px;
  margin-bottom: 8px;
  color: #555;
  font-weight: 500;
}

.file-input {
  display: block;
  padding: 12px;
  font-size: 16px;
  border: 1px solid #ccc;
  border-radius: 4px;
  width: 100%;
  max-width: 400px;
  background-color: #f9f9f9;
  cursor: pointer;
  height: 50px;
}

.file-input:hover {
  border-color: #007bff;
}

.file-input:focus {
  outline: none;
  border-color: #0056b3;
  box-shadow: 0 0 5px rgba(0, 91, 187, 0.5);
}

.large-button {
  font-size: 16px;
  padding: 12px 24px;
  background-color: #608b84;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 20px;
}

.large-button-anuler {
  font-size: 16px;
  padding: 12px 24px;
  background-color: #b00020;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 20px;
}

.large-button:hover {
  background-color: #4a6f6b;
}
</style>
