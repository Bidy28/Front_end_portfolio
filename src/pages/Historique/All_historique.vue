<template>
  <Container title="Historique des mouvements de caisse">
    
    <div class="dropdown-container">
      <label for="mouvement-select" class="dropdown-label"
        >Filtrer par Mouvement :</label
      >
      <select
        id="mouvement-select"
        v-model="selectedMouvementId"
        class="dropdown-select"
      >
        <option value="">Tous les mouvements</option>
        <option
          v-for="mouvement in mouvements"
          :key="mouvement.id"
          :value="mouvement.id"
        >
          {{ mouvement.nom }}
        </option>
      </select>
    </div>

    <v-toolbar color="primary">
        <v-toolbar-title> Lites des historiques de mouvement de caisse </v-toolbar-title>
        <v-text-field
          v-model="search"
          variant="outlined"
          class="mr-10 text-black"
          prepend-inner-icon="mdi-magnify"
          placeholder="Rechercher ..."
        ></v-text-field>
      </v-toolbar>

    <v-data-table
      :search="search"
      height="100%"
      fixed-header
      :items-per-page="itemsPerPage"
      :headers="headers"
      :items="filteredHistoriques"
      hide-default-footer
    >
      <template v-slot:item="{ item }">
        <tr
          :style="{
            backgroundColor: getBackgroundColor(
              item.type?.mouvement_id || item.nature_type?.mouvement_id
            ),
          }"
        >
          <td>{{ new Date(item.date_paiement).toLocaleDateString() }}</td>
          <td>{{ item.montant }}</td>
          <td>{{ item.libelle }}</td>
          <td>
            <span v-if="item.user && item.user.name">{{ item.user.name }}</span>
            <span v-else-if="item.source">{{ item.source }}</span>
            <span v-else></span>
          </td>
          <td>{{ item.type?.nom || item.nature_type?.libelle || "" }}</td>
          <td>
            <v-avatar
          class="btn-add"
          color="red"
          size="40"
          @click="openDeleteModal(item)"
        >
          <v-icon>mdi-delete</v-icon>
        </v-avatar>
          </td>
        </tr>
      </template>
     
    </v-data-table>

    <div v-if="isModaldeleteVisible" class="modal">
      <div class="modal-content">
        Voulez vous vraiment supprimer cet historique ?
        <div class="d-flex flex-column align-center">
          <div class="bouton">
            <button class="large-button mr-2" @click="deleteHistorique">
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

  </Container>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useI18n } from "vue-i18n";
import Container from "@/components/Container/Container.vue";
import { Get , Post , showMessage } from "../../http";

const { t } = useI18n();
const search = ref("");
const selectedMouvementId = ref("");
const selectedHistorique = ref(null);
const isModaldeleteVisible = ref(false);
const itemsPerPage = ref(100);
const headers = [
  { title: t("Date de paiement"), key: "date_paiement" },
  { title: "Montant", key: "montant" },
  { title: "Libellé", key: "libelle" },
  { title: t("Nom"), key: "nom" },
  { title: t("Type"), key: "type" },
  {title: "Actions", key: "actions" , sortable: false}
];

const historiques = ref([]);
const mouvements = ref([]);

const openDeleteModal = (item) => {
  selectedHistorique.value = item;
  console.log(selectedHistorique.value);
  isModaldeleteVisible.value = true;
};

const fetchHistoriques = async () => {
  try {
    const response = await Get({ url: `/historique` });
    if (response.status === 200) {
      historiques.value = response.data;
    } else {
      console.error(response);
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des historiques:", error);
  }
};

const deleteHistorique = async () => {
  try {
    const response = await Post({
      url: `/historique/delete`,
      data: { id: selectedHistorique.value.id ,
        type: selectedHistorique.value.id_type,
      },
    });
    if (response.status === 200) {
      showMessage("Historique supprimé avec succès", "success");
      fetchHistoriques();
      isModaldeleteVisible.value = false;
      selectedHistorique.value = null;
    } else {
      console.error(response);
    }
  } catch (error) {
    console.error("Erreur lors de la suppression de l'historique:", error);
  }
};

const fetchMouvements = async () => {
  try {
    const response = await Get({ url: `/mouvements` });
    if (response.status === 200) {
      mouvements.value = response.data;
    } else {
      console.error(response);
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des mouvements:", error);
  }
};

const filteredHistoriques = computed(() => {
  const searchTerm = search.value.toLowerCase();

  return historiques.value.filter((historique) => {
    const libelle = historique.libelle?.toLowerCase() || "";
    const datePaiement = historique.date_paiement || "";
    const userName = historique.user?.name?.toLowerCase() || "";
    const typeNom = historique.type?.nom?.toLowerCase() || "";
    const natureLibelle = historique.nature_type?.libelle?.toLowerCase() || "";

    const mouvementId =
      historique.type?.mouvement_id || historique.nature_type?.mouvement_id;

    const matchesMouvementId =
      !selectedMouvementId.value || mouvementId == selectedMouvementId.value;
    const matchesSearchTerm =
      libelle.includes(searchTerm) ||
      datePaiement.includes(searchTerm) ||
      userName.includes(searchTerm) ||
      typeNom.includes(searchTerm) ||
      natureLibelle.includes(searchTerm);

    return matchesMouvementId && matchesSearchTerm;
  });
});

const getBackgroundColor = (mouvementId) => {
  switch (mouvementId) {
    case 1:
      return "#e0f7fa";
    case 2:
      return "#ffebee";
    default:
      return "#ffffff";
  }
};

onMounted(() => {
  fetchHistoriques();
  fetchMouvements();
});
</script>
<style scoped>
.search-input-container {
  position: relative;
  max-width: 300px;
  margin-bottom: 15px;
}

.dropdown-container {
  margin-bottom: 15px;
}

.search-input {
  padding: 8px 12px;
  font-size: 16px;
  width: 100%;
  border: 1px solid #ccc;
  border-radius: 4px;
  transition: border-color 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.search-input:focus {
  border-color: #4caf50;
  outline: none;
  box-shadow: 0 0 5px rgba(76, 175, 80, 0.5);
}

.dropdown-label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.dropdown-select {
  padding: 8px 12px;
  font-size: 16px;
  width: 100%;
  border: 1px solid #ccc;
  border-radius: 4px;
  transition: border-color 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dropdown-select:focus {
  border-color: #4caf50;
  outline: none;
  box-shadow: 0 0 5px rgba(76, 175, 80, 0.5);
}

.data-table {
  border-collapse: collapse;
  width: 100%;
  margin-top: 20px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.data-table th,
.data-table td {
  padding: 12px;
  border: 1px solid #ddd;
  text-align: left;
}

.data-table th {
  background-color: #f2f2f2;
  font-weight: bold;
}

.data-table tr:nth-child(even) {
  background-color: #f9f9f9;
}

.data-table tr:hover {
  background-color: #f1f1f1;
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
.bouton {
  display: flex;
  justify-content: space-between;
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
</style>
