<template>
  <Container>
    <h2>Mouvement de Caisse</h2>

    <div class="form-group">
      <label for="nature">Nature</label>
      <select v-model="selectedNature" class="form-control" id="nature">
        <option v-for="nature in natures" :key="nature.id" :value="nature">
          {{ getNatureLabel(nature) }}
        </option>
      </select>
    </div>

    <div class="form-group">
      <label for="dateMouvement">Date du Mouvement</label>
      <input
        type="date"
        v-model="dateMouvement"
        class="form-control"
        id="dateMouvement"
      />
    </div>

    <template v-if="selectedNature">
      <template v-if="selectedNature.mouvement_id === 1">
        <div class="form-group">
          <label for="montant">Montant</label>
          <input
            type="number"
            v-model="montant"
            class="form-control"
            id="montant"
            placeholder="Entrez le montant"
          />
        </div>
      </template>

      <template v-if="selectedNature.mouvement_id === 2">
        <div class="form-group">
          <label for="montant">Montant</label>
          <input
            type="number"
            v-model="montant"
            class="form-control"
            id="montant"
            placeholder="Entrez le montant"
          />
        </div>
      </template>

      <div class="form-group">
        <label for="nom">Nom ou Utilisateur</label>
        <v-combobox
          v-model="selectedUser"
          :items="userSuggestions"
          item-title="name"
          item-value="id"
          label="Tapez le nom"
          variant="outlined"
          v-model:search="userName"
          @update:modelValue="handleUserInput"
          return-object
          hide-no-data
          :clearable="true"
        />
      </div>

      <div class="form-group">
        <label for="libelleHistorique">Libellé de l'historique</label>
        <input
          type="text"
          v-model="libelleHistorique"
          class="form-control"
          id="libelleHistorique"
          placeholder="Entrez le libellé de l'historique"
        />
      </div>
    </template>

    <button @click="submitData" class="btn btn-primary">Valider</button>
  </Container>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import Container from "@/components/Container/Container.vue";
import { Get, Post, showMessage } from "../../http";

const natures = ref([]);
const montant = ref(null);
const selectedNature = ref(null);
const libelleHistorique = ref("");
const userSuggestions = ref([]);
const selectedUserId = ref(null);
const userName = ref("");
const dateMouvement = ref("");
const selectedUser = ref(null);

const getNatureLabel = (nature) => {
  return nature.mouvement_id === 1 ? nature.nom : nature.libelle;
};

const fetchNatures = async () => {
  try {
    const [naturesPayement, naturesSortie] = await Promise.all([
      Get({ url: "/natures-payement" }),
      Get({ url: "/natures-sortie" }),
    ]);
    natures.value = [...naturesPayement.data, ...naturesSortie.data];
  } catch (error) {
    console.error("Erreur lors du chargement des natures :", error);
  }
};

const fetchMontantById = async (id) => {
  try {
    const response = await Get({ url: `/nature-sortie/${id}/montant` });
    if (response.status === 200) {
      montant.value = response.data.montant;
    } else {
      montant.value = null;
    }
  } catch (error) {
    console.error("Erreur lors de la récupération du montant :", error);
    montant.value = null; 
  }
};

const getCurrentDate = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

const fetchUsers = async () => {
  if (userName.value.length < 2) return;
  try {
    const response = await Get({ url: `/membres?name=${userName.value}` });
    userSuggestions.value = response.data.map((user) => ({
      id: user.id,
      name: user.name,
      key: user.id,
    }));
  } catch (error) {
    console.error("Erreur lors du chargement des utilisateurs :", error);
  }
};

onMounted(() => {
  fetchNatures();
  dateMouvement.value = getCurrentDate();
});

watch(selectedNature, (newNature) => {
  if (newNature) {
    if (newNature.mouvement_id === 2) {
      fetchMontantById(newNature.id); 
    } else {
      montant.value = null; 
    }
  }
});

watch(userName, (newValue) => {
  if (newValue && newValue.length >= 2) {
    fetchUsers();
  } else {
    userSuggestions.value = [];
  }
});

watch(selectedUser, (newSelectedUser) => {
  if (!newSelectedUser) {
    selectedUser.value = null;
    selectedUserId.value = null;
  } else {
    userName.value = newSelectedUser.name;
  }
});

watch([selectedNature, userName], ([newNature, newUserName]) => {
  if (newNature || newUserName) {
    if (newNature && newUserName) {
      libelleHistorique.value = `${getNatureLabel(newNature)} de la part de ${newUserName}`;
    } else if (newNature) {
      libelleHistorique.value = `${getNatureLabel(newNature)}`;
    }
  } else {
    libelleHistorique.value = "";
  }
});

const submitData = async () => {
  try {
    const data = {
      nature: selectedNature.value.mouvement_id,
      montant:
        selectedNature.value.mouvement_id === 1
          ? montant.value 
          : selectedNature.value.mouvement_id === 2
            ? montant.value 
            : null,
      source: selectedUser.value ? selectedUser.value.id : userName.value, 
      libelle: libelleHistorique.value || null,
      dateMouvement: dateMouvement.value,
      nature_id: selectedNature.value.id,
    };
    console.log(data);
    const response = await Post({
      url: "/mouvement-argent",
      data,
    });
    if (response.status === 200) {
      showMessage("Données enregistrées avec succès !", "success");
      montant.value = null;
      userName.value = "";
      libelleHistorique.value = "";
      selectedUser.value = null;
      selectedNature.value = null;
      dateMouvement.value = getCurrentDate();
    }
  } catch (error) {
    console.error("Erreur lors de l'enregistrement :", error);
    showMessage("Une erreur est survenue lors de l'enregistrement", "error");
  }
};

const handleUserInput = (selected) => {
  if (selected && typeof selected === "object" && selected.name) {
    selectedUser.value = selected;
    userName.value = selected.name;
    console.log("Utilisateur sélectionné :", selected);
  } else if (typeof selected === "string" && selected.length > 0) {
    selectedUser.value = null;
    userName.value = selected;
    console.log("Texte tapé :", selected);
  } else {
    console.log("Aucune sélection ou saisie libre détectée");
  }
};
</script>

<style scoped>
form {
  max-width: 600px;
  margin: 0 auto;
  background-color: #f9f9f9;
  border-radius: 8px;
  box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
  font-family: Arial, sans-serif;
}

h2 {
  font-size: 1.8rem;
  margin-bottom: 20px;
  color: #333;
  text-align: center;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-weight: 600;
  color: #555;
  margin-bottom: 8px;
}

.form-control {
  width: 100%;
  padding: 10px;
  border-radius: 4px;
  border: 1px solid #ccc;
  font-size: 1rem;
  transition:
    border-color 0.3s ease,
    box-shadow 0.3s ease;
}

.form-control:focus {
  border-color: #3498db;
  box-shadow: 0 0 5px rgba(52, 152, 219, 0.3);
  outline: none;
}

.btn-primary {
  display: block;
  width: 100%;
  padding: 12px;
  background-color:#608b84;
  border-radius: 4px;
  color: #fff;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.btn-primary:hover {
  background-color: #6ea8a1;
}

.suggestions-list {
  list-style-type: none;
  padding: 0;
  margin-top: 5px;
  border: 1px solid #ddd;
  border-radius: 4px;
  max-height: 200px;
  overflow-y: auto;
  background-color: #fff;
  box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
}

.suggestions-list li {
  padding: 10px;
  cursor: pointer;
  color: #555;
  transition: background-color 0.2s ease;
}

.suggestions-list li:hover {
  background-color: #e1f5fe;
}

:deep .v-combobox .v-field .v-field__input > input {
  flex: 1 1;
  opacity: 3;
}

@media (max-width: 600px) {
  h2 {
    font-size: 1.6rem;
  }
  .form-control,
  .btn-primary {
    font-size: 0.9rem;
  }
}
</style>
