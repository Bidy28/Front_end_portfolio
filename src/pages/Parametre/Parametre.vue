<template>
  <Container title="Configuration de l'application" type="short">
    <!-- Formulaire pour ajouter le montant -->
    <div class="pb-5">
      <v-btn
        color="primary"
        @click="ouvrirModal"
        class="mr-4"
        style="width: 300px"
      >
        Ajouter un Montant à Payer
      </v-btn>
    </div>

    <div>
      <v-toolbar color="primary">
        <v-toolbar-title> Historiques des montnants à payer </v-toolbar-title>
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
        :items="listMontant"
        :search="search"
        :items-per-page="100"
        class="elevation-1"
        hide-default-footer
      >
        <template v-slot:item.valeur="{ item }">
          <span style="color: red">{{ formatMontant(item.valeur) }} AR</span>
        </template>
        <template v-slot:item.date_debut="{ item }">
          <span>{{ formatDate(item.date_debut) }}</span>
        </template>

        <template v-slot:item.actions="{ item }">
          <v-avatar color="primary" @click="showEditDialog(item)" class="mr-1">
            <v-icon>mdi-pencil</v-icon>
          </v-avatar>
          <v-avatar color="error" @click="deleteParam(item)">
            <v-icon>mdi-delete</v-icon>
          </v-avatar>
        </template>
      </v-data-table>
    </div>

    <div v-if="isModalEditVisible" class="modal">
      <div class="modal-content">
        <h3>Modifier Montant à Payer</h3>
        <div class="form-group">
          <label for="montant">Montant à Payer:</label>
          <input
            type="number"
            id="montant"
            v-model="montant"
            placeholder="Entrez le montant"
            class="input-field"
          />
        </div>
        <label for="date-debut">Date de Début:</label>
        <input
          type="date"
          id="date-debut"
          v-model="dateDebut"
          class="input-field"
        />
        <div class="modal-buttons">
          <button @click="saveParametre" class="btn btn-save">
            Enregistrer Montant
          </button>
          <button @click="closeModal" class="btn btn-cancel">Annuler</button>
        </div>
      </div>
    </div>

    <v-dialog v-model="isOuvrirVisible" persistent max-width="600px">
      <div class="parametre-container">
        <v-toolbar :height="40" color="white">
          <v-toolbar-title> Ajouter un Montant à Payer </v-toolbar-title>
          <v-icon @click="isOuvrirVisible= false">mdi-close-circle</v-icon>
        </v-toolbar> 

      <div class="form-group">
        <label for="montant">Montant à Payer:</label>
        <input
          type="number"
          id="montant"
          v-model="montant"
          placeholder="Entrez le montant"
          class="input-field"
        />
      </div>

      <label for="date-debut">Date de Début:</label>
      <input
        type="date"
        id="date-debut"
        v-model="dateDebut"
        class="input-field"
      />
      <button @click="saveConfig" class="btn btn-save">
        Enregistrer Montant
      </button>
    </div>

    </v-dialog>
  </Container>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { Post, showMessage, Get, formatMontant, formatDate } from "../../http"; 
import Container from "@/components/Container/Container.vue";

const montant = ref("");
const dateDebut = ref(""); // Variable pour la date de début
const lastMontant = ref(null);
const lastDateDebut = ref(null);
const listMontant = ref([]);
const isModalEditVisible = ref(false);
const isOuvrirVisible = ref(false);
const selectedMontant = ref(null);

const search = ref(""); // Variable pour la recherche

const filterdMontant = computed(() => {
  const searchValue = search.value.trim().toLowerCase();
  if (!searchValue) return listMontant.value;
  return listMontant.value.filter(
    (montant) =>
      montant.valeur.toString().includes(searchValue) ||
      montant.date_debut.toLowerCase().includes(searchValue)
  );
});

const ouvrirModal = () => {
  isOuvrirVisible.value = true;
};

const deleteParam = async (montant) => {
  try {
    const response = await Post({
      url: `/parametre/delete`,
      data: { selectedMontant: montant.id },
    });

    if (response.status === 200) {
      showMessage("Montant supprimé avec succès.", "success");
      await getMontants();
    } else {
      showMessage("Erreur lors de la suppression du montant.", "error");
    }
  } catch (error) {
    console.log(error);
    showMessage("Erreur lors de la suppression du montant.", "error");
  }
};


const saveConfig = async () => {
  try {
    const response = await Post({
      url: `/parametre`, // Changez l'URL selon votre API
      data: {
        valeur: montant.value,
        date_debut: dateDebut.value,
      },
    });

    if (response.status === 200) {
      showMessage("Paramètres enregistrés avec succès.", "success");
      montant.value = "";
      dateDebut.value = "";
      await getMontants();
      isOuvrirVisible.value = false;
    } else {
      showMessage("Erreur lors de l'enregistrement des paramètres.", "error");
    }
  } catch (error) {
    console.log(error);
    showMessage("Erreur lors de l'ajout des paramètres.", "error");
  }
};

const showEditDialog = (montant) => {
  selectedMontant.value = montant;
  montant.value = montant.valeur;
  dateDebut.value = montant.date_debut;
  isModalEditVisible.value = true;
  console.log("montant", selectedMontant.value);
};

const closeModal = () => {
  isModalEditVisible.value = false;
};

const getLastMontant = async () => {
  try {
    const response = await Get({ url: `/montant-a-payer/last` });
    if (response.status === 200 && response.data) {
      lastMontant.value = response.data; // Stocke le dernier montant
    } else {
      showMessage("Impossible de récupérer le dernier montant.", "error");
    }
  } catch (error) {
    console.log(error);
    showMessage("Erreur lors de la récupération du dernier montant.", "error");
  }
};


const saveParametre = async () => {
  try {
    const response = await Post({
      url: `/parametre/update`, // Changez l'URL selon votre API
      data: {
        selectedMontant: selectedMontant.value.id,
        valeur: montant.value,
        date_debut: dateDebut.value,
      },
    });

    if (response.status === 200) {
      showMessage("Paramètres enregistrés avec succès.", "success");
      montant.value = "";
      dateDebut.value = "";
      isModalEditVisible.value = false;
      await getMontants();
    } else {
      showMessage("Erreur lors de l'enregistrement des paramètres.", "error");
    }
  } catch (error) {
    console.log(error);
    showMessage("Erreur lors de l'ajout des paramètres.", "error");
  }
};

const getMontants = async () => {
  try {
    const response = await Get({ url: `/montant-a-payer` });
    if (response.status === 200 && response.data) {
      listMontant.value = response.data;
    } else {
      showMessage("Impossible de récupérer les montants.", "error");
    }
  } catch (error) {
    console.log(error);
    showMessage("Erreur lors de la récupération des montants.", "error");
  }
};

const headers = [
  { title: "Montant", value: "valeur" },
  { title: "Date de Début", value: "date_debut" },
  { title: "Actions", value: "actions", sortable: false },
];

onMounted(() => {
  getLastMontant();
  getMontants();
});
</script>

<style scoped>
.last-montant {
  font-size: 16px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 20px;
}

.last-date-debut {
  font-size: 16px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 20px;
}

.parametre-container {
  max-width: 400px; /* Largeur maximum pour uniformité */
  margin: 20px auto;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  background-color: #fff;
  height: 250px; /* Hauteur fixe pour uniformité */
  display: flex;
  flex-direction: column; /* Pour un alignement vertical */
  justify-content: space-between; /* Pour espacer le contenu */
}

.form-group {
  margin-bottom: 15px;
}

.input-field {
  width: 100%;
  padding: 10px;
  font-size: 16px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.btn-save {
  background-color: #608b84;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.3s;
  margin-top: 10px;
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
  max-width: 400px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
}
.btn-cancel {
  background-color: #b00020;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.3s;
  float: right;
  margin-top: 10px;
}


</style>
