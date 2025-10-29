<template>
  <Container title="">
    <div class="table-container">
      <h3>Liste des Paiements des Membres</h3>
      <br />
      <div class="year-selector">
        <v-combobox
          v-model="year"
          :items="years"
          @update:modelValue="onYearChange"
          label="Sélectionner l'Année"
        >
        </v-combobox>
        <!-- <v-btn @click="listePayments" color="primary">Rechercher</v-btn>  -->
      </div>

      <v-toolbar color="primary">
        <v-toolbar-title>Filtrer les Membres</v-toolbar-title>
        <v-text-field
          v-model="search"
          variant="outlined"
          class="mr-10 text-black"
          prepend-inner-icon="mdi-magnify"
          placeholder="Rechercher ..."
        ></v-text-field>
      </v-toolbar>
      <v-toolbar color="white">
        <v-btn  @click="ouvrirModalPayerPlusieurs" color="primary">Faire un paiement multiple
        </v-btn>
      </v-toolbar>

      <table class="payment-table">
        <thead>
          <tr>
            <th>
              <input type="checkbox" @change="toggleSelectAll" />
            </th>
            <th>Membre</th>
            <th v-for="month in mois" :key="month">{{ month }}</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredPaiements" :key="user.id">
            <td>
              <input type="checkbox" v-model="user.selected" @change="toggleUserSelection(user)" />
            </td>
            <td>{{ user.nom }}</td>
            <td v-for="month in mois" :key="month">
              <div
                :class="{
                  'btn-paid':
                    isPaid(user, mois.indexOf(month) + 1, selectedYear) &&
                    !isPartialPayment(
                      user,
                      mois.indexOf(month) + 1,
                      selectedYear
                    ),
                  'btn-not-paid':
                    !isPaid(user, mois.indexOf(month) + 1, selectedYear) &&
                    !isPartialPayment(
                      user,
                      mois.indexOf(month) + 1,
                      selectedYear
                    ),
                  'btn-partial-paid': isPartialPayment(
                    user,
                    mois.indexOf(month) + 1,
                    selectedYear
                  ),
                  'btn-greyed-out':
                    isBeforeLastDateDebut(
                      user,
                      mois.indexOf(month) + 1,
                      selectedYear
                    ) || missingDateAdhesion(user),
                }"
              >
                <template
                  v-if="
                    isBeforeLastDateDebut(
                      user,
                      mois.indexOf(month) + 1,
                      selectedYear
                    ) || missingDateAdhesion(user)
                  "
                >
                </template>
                <template v-else>
                  <span
                    v-if="isPaid(user, mois.indexOf(month) + 1, selectedYear)"
                    class="mdi mdi-check"
                    style="color: green"
                  ></span>
                  <span
                    v-else-if="
                      !isPaid(user, mois.indexOf(month) + 1, selectedYear) &&
                      !isPartialPayment(
                        user,
                        mois.indexOf(month) + 1,
                        selectedYear
                      ) &&
                      !missingDateAdhesion(user.id)
                    "
                    class="mdi mdi-alpha-x"
                    style="color: red"
                  ></span>
                  <span
                    v-if="
                      isPartialPayment(
                        user,
                        mois.indexOf(month) + 1,
                        selectedYear
                      )
                    "
                  >
                    (reste:
                    {{
                      getMontantRestant(
                        user,
                        `${mois.indexOf(month) + 1}-${selectedYear}`
                      )
                    }}
                    AR)
                  </span>
                </template>
              </div>
            </td>

            <td>
              <button @click="ouvrirModal(user.id)" class="btn-pay">
                Faire un paiement
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="isModalOpen" class="modal">
      <div class="modal-content">
        <span class="close" @click="fermerModal">&times;</span>
        <h3>Ajouter un Paiement pour {{ currentUser?.name }}</h3>
        <div class="form-group">
          <label for="date_de_paiement">Date de Paiement:</label>
          <input type="date" id="date_de_paiement" v-model="paymentDate" />
        </div>
        <div class="form-group" v-if="lastMontant !== null">
          <label for="montant">Montant:</label>
          <input
            type="number"
            id="montant"
            v-model="montant"
            :placeholder="montant ? '' : 'Entrez le montant'"
          />
        </div>
        <div class="modal-actions">
          <button @click="fermerModal" class="btn btn-secondary">
            Annuler
          </button>
          <button @click="payer" class="btn btn-primary">
            Enregistrer Paiement
          </button>
        </div>
      </div>
    </div>

    <v-dialog v-model="isModalPayerPlusieursOpen" persistent max-width="500px">
      <v-card>
        <v-toolbar :height="40" color="primary">
          <v-toolbar-title>Enregistrement Paiement </v-toolbar-title>
          <v-spacer></v-spacer>
          <v-icon @click="fermerouvrirModalPayerPlusieurs"
            >mdi-close-circle</v-icon
          >
        </v-toolbar>
        <v-container>
          <v-row>
            <v-col cols="12" sm="12">
              <v-text-field
                v-model="paymentDate"
                variant="outlined"
                label="Date de Paiement"
                type="date"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="12">
              <v-text-field
                v-model="montant"
                label="Montant"
                variant="outlined"
                type="number"
                :placeholder="montant ? '' : 'Entrez le montant'"
                v-if="lastMontant !== null"
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="12">
                <div class="modal-actions">
                <v-btn
                  @click="fermerouvrirModalPayerPlusieurs"
                  color="error"
                >
                  Annuler
                </v-btn>
                <v-btn @click="payerPlusieur" color="success">
                  Enregistrer Paiement
                </v-btn>
              </div>
            </v-col>
          </v-row>
        </v-container>
      </v-card>
    </v-dialog>
  </Container>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { Get, Post, showMessage } from "../../http";
import Container from "@/components/Container/Container.vue";
import { ca, da, he } from "element-plus/es/locale/index.mjs";
import { useLoading } from "vue-loading-overlay";
import "vue-loading-overlay/dist/css/index.css";

const $loading = useLoading({
  // options
});

const users = ref([]);
const mois = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];
const year = ref(new Date().getFullYear());
const years = ref([]);
const selectedYear = ref(new Date().getFullYear());
const isModalOpen = ref(false);
const currentUser = ref(null);
const paymentDate = ref("");
const montant = ref(0);
const montants = ref([]);
const lastMontant = ref(null);
const lastDateDebuts = ref([]);
const paiements = ref([]);
const allSelected = ref(false);
const isModalPayerPlusieursOpen = ref(false);

const search = ref("");

const filteredPaiements = computed(() => {
  const searchTerm = search.value.trim().toLowerCase();
  if (!searchTerm) return paiements.value;
  return paiements.value.filter((user) =>
    user.nom.toLowerCase().includes(searchTerm)
  );
});


const toggleSelectAll = (event) => {
  allSelected.value = event.target.checked;
  filteredPaiements.value.forEach((user) => {
    user.selected = allSelected.value;
    if (allSelected.value) {
      if (!selectedUsers.value.some((u) => u.id === user.id)) {
        selectedUsers.value.push({ id: user.id, nom: user.nom, date_adhesion: user.date_adhesion });
      }
    } else {
      selectedUsers.value = [];
    }
  });
};

const toggleUserSelection = (user) => {
  if (user.selected) {
    if (!selectedUsers.value.some((u) => u.id === user.id)) {
      selectedUsers.value.push({ id: user.id, nom: user.nom, date_adhesion: user.date_adhesion });
    }
  } else {
    selectedUsers.value = selectedUsers.value.filter((u) => u.id !== user.id);
    allSelected.value = false; // Uncheck the "select all" checkbox if any user is deselected
  }
};
const getMontantRestant = (user, moisAnnee) => {
  console.log(user.montantRestantPerMonth[moisAnnee]);
  return user.montantRestantPerMonth[moisAnnee] || null;
};
const fetchYears = () => {
  const currentYear = new Date().getFullYear();
  years.value = [];
  for (let i = -20; i <= 20; i++) {
    years.value.push(currentYear + i);
  }
};

const onYearChange = async (selectedYear) => {
  year.value = selectedYear;
  await listePayments();
};
const selectedUsers = ref([]);
// const selectedUsersArray = ref([]);

const ouvrirModalPayerPlusieurs = () => {
  selectedUsers.value = allSelected.value
    ? filteredPaiements.value.map((user) => ({ id: user.id, nom: user.nom }))
    : filteredPaiements.value
        .filter((user) => user.selected)
        .map((user) => ({
          id: user.id,
          nom: user.nom,
          date_adhesion: user.date_adhesion,
        }));

  console.log("selectedUsers", selectedUsers);

  // selectedUsersArray = selectedUsers.value._rawValue;
  // console.log("selectedUsersArray", selectedUsersArray);
  if (selectedUsers.value.length === 0) {
    showMessage("Veuillez sélectionner au moins un utilisateur.", "warning");
    return;
  } else {
    const usersWithoutDateAdhesion = selectedUsers.value.filter(
      (user) => !user.date_adhesion
    );
    if (usersWithoutDateAdhesion.length > 0) {
      showMessage(
        "Tous les utilisateurs sélectionnés doivent avoir une date d'adhésion.",
        "warning"
      );
      return;
    }

    montant.value = lastMontant.value || 0;
    paymentDate.value = new Date().toISOString().split("T")[0];

    isModalPayerPlusieursOpen.value = true;
  }
};

const fermerouvrirModalPayerPlusieurs = () => {
  isModalPayerPlusieursOpen.value = false;
  selectedUsers.value = [];
};

const listePayments = async () => {
  const loader = $loading.show();

  try {
    // console.log("year", year.value);
    selectedYear.value = year.value;
    const response = await Get({ url: `/payments/${year.value}` });
    if (response.status === 200) {
      paiements.value = response.data;
      // console.log(paiements.value);
      // console.log("paiements", paiements.value);
    } else {
      showMessage("Impossible de récupérer les paiements.", "error");
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des paiements:", error);
  } finally {
    loader.hide();
  }
};

const getLastDateDebut = async () => {
  try {
    const response = await Get({ url: `/debut-de-cotisation/last` });
    if (response.status === 200 && response.data) {
      lastDateDebuts.value = response.data;
      // console.log(lastDateDebuts.value);
    } else {
      showMessage(
        "Impossible de récupérer les dernières dates de début.",
        "error"
      );
    }
  } catch (error) {
    showMessage(
      "Erreur lors de la récupération des dernières dates de début.",
      "error"
    );
  }
};

const isBeforeLastDateDebut = (user, month, year) => {
  if (!user.date_adhesion) return true;

  const startDate = new Date(user.date_adhesion);
  const paymentDate = new Date(year, month);

  return paymentDate < startDate;
};

const missingDateAdhesion = (user) => {
  if (!user?.date_adhesion) {
    return true;
  }
  return false;
};

const isPaid = (user, month, year) => {
  // console.log("user", user);

  if (
    !user ||
    !Array.isArray(user.operations) ||
    user.operations.length === 0
  ) {
    return false;
  }

  return user.operations.some(
    (payment) =>
      payment.mois == month && payment.annee == year && payment.is_partial == 0
  );
};

const isPartialPayment = (user, month, year) => {
  if (
    !user ||
    !Array.isArray(user.operations) ||
    user.operations.length === 0
  ) {
    return false;
  }

  return user.operations.some(
    (payment) =>
      payment.mois == month && payment.annee == year && payment.is_partial == 1
  );
};

const getLastMontant = async () => {
  try {
    const response = await Get({ url: `/montant-a-payer/last` });
    if (response.status === 200 && response.data) {
      lastMontant.value = response.data.valeur;
    } else {
      showMessage("Impossible de récupérer le dernier montant.", "error");
    }
  } catch (error) {
    showMessage("Erreur lors de la récupération du dernier montant.", "error");
  }
};

const getMontants = async () => {
  try {
    const response = await Get({ url: `/all-montant` });
    if (response.status === 200 && response.data) {
      montants.value = response.data;
      // console.log(montants.value);
    } else {
      showMessage("Impossible de récupérer le montant.", "error");
    }
  } catch (error) {
    showMessage("Erreur lors de la récupération du montant.", "error");
  }
};

const ouvrirModal = async (userId) => {
  currentUser.value = paiements.value.find((user) => user.id === userId);

  console.log("currentUser modal", currentUser.value);
  paymentDate.value = new Date().toISOString().split("T")[0];

  const lastPaymentResponse = await Get({ url: `/paiement/dernier/${userId}` });
  const lastPayment = lastPaymentResponse.data;

  montant.value = lastMontant.value || 0;

  let mois = null;
  let annee = null;

  isModalOpen.value = true;
  if (lastPayment && lastPayment.mois && lastPayment.annee) {
    // console.log("ato ve");

    mois = lastPayment.mois;
    annee = lastPayment.annee;

    if (lastPayment.is_partial === 0) {
      mois++;
      if (mois > 12) {
        mois = 1;
        annee++;
      }
    }
  } else {
    let dateDebut = null;
    for (const dateInfo of lastDateDebuts.value) {
      if (dateInfo.user_id === userId) {
        if (dateInfo.date_adhesion === null) {
          dateDebut = null;
        } else {
          dateDebut = new Date(dateInfo.date_adhesion);
          mois = dateDebut.getMonth() + 1;
          annee = dateDebut.getFullYear();
        }
        break;
      }
    }

    if (!dateDebut) {
      showMessage(
        "Cet utilisateur n'a pas encore de date d'adhésion.",
        "warning"
      );
      isModalOpen.value = false;
    }

    if (currentUser.value && currentUser.value.last_date_debut) {
      const dateDebut = new Date(currentUser.value.last_date_debut);

      mois = dateDebut.getMonth() + 1;
      annee = dateDebut.getFullYear();
    }
  }
};

const fermerModal = () => {
  isModalOpen.value = false;
  paymentDate.value = "";
  montant.value = 0;
  currentUser.value = null;
};

const payer = async () => {
  if (!currentUser.value || !currentUser.value.id) {
    console.error(
      "Utilisateur non trouvé. Vérifiez si currentUser est correctement chargé."
    );
    showMessage("Erreur : utilisateur non trouvé.", "error");
    return;
  }

  const userId = currentUser.value.id;
  const userName = currentUser.value.name;

  const valeur = montant.value;
  const date = paymentDate.value;

  console.log("valeur", valeur);
  console.log("date", date);

  if (valeur <= 0 || !date) {
    showMessage("Veuillez remplir tous les champs correctement.", "error");
    return;
  }

  try {
    const response = await Post({
      url: `/payer`,
      data: { userId, valeur, date, userName },
    });

    if (response.status === 200) {
      showMessage("Paiement enregistré avec succès !", "success");
      fermerModal();
      users.value = [...users.value];
      await listePayments();
    }
  } catch (error) {
    console.error("Erreur lors de l'ajout du paiement:", error);
    showMessage("Erreur lors de l'ajout du paiement.", "error");
  }
};

const payerPlusieur = async () => {
  if (selectedUsers.length === 0) {
    alert("Veuillez sélectionner au moins un utilisateur.");
    return;
  }
  console.log("selectedUsers", selectedUsers);

  const valeur = montant.value;
  const date = paymentDate.value;

  if (valeur <= 0 || !date) {
    alert("Veuillez remplir tous les champs correctement.");
    return;
  }

  try {
    const response = await Post({
      url: `/payer-cotisation/plusieurs`,
      data: { selectedUsers: selectedUsers.value, valeur, date },
    });

    if (response.status === 200) {
      showMessage("Paiements enregistrés avec succès !", "success");
      fermerouvrirModalPayerPlusieurs();
      allSelected.value = false;
      await listePayments();
    }
  } catch (error) {
    console.error("Erreur lors de l'ajout des paiements:", error);
    showMessage("Erreur lors de l'ajout des paiements.", "error");
  }
};
onMounted(() => {
  getLastDateDebut();
  fetchYears();
  getLastMontant();
  getMontants();
  listePayments();
});
</script>
<style scoped>
.table-container {
  width: 100%;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.payment-table {
  width: 100%;
  border-collapse: collapse;
}

.payment-table th,
.payment-table td {
  padding: 10px;
  border: 1px solid #ddd;
  text-align: center;
}

.btn-pay {
  background-color: #608b84;
  color: white;
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-pay:hover {
  background-color: #7eb8b2;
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
  padding: 30px;
  border-radius: 10px;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.modal-content h3 {
  margin-bottom: 20px;
  font-size: 20px;
  text-align: center;
}

.modal-content label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
}

.modal-content input {
  width: 100%;
  padding: 10px;
  margin-bottom: 15px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 16px;
}

.modal-actions {
  margin-top: 25px;
  display: flex;
  justify-content: space-between;
}

.modal-actions .btn {
  padding: 10px 20px;
  font-size: 16px;
}

.btn-primary {
  background-color: #3a863f;
  color: white;
  border: none;
  border-radius: 4px;
}

.btn-secondary {
  background-color: #f44336;
  color: white;
  border: none;
  border-radius: 4px;
}

.btn-primary:hover {
  background-color: #45a049;
}

.btn-secondary:hover {
  background-color: #d32f2f;
}

.btn-paid {
  background-color: #4caf50; /* Vert */
  color: white;
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-not-paid {
  background-color: #f44336;
  color: white;
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.btn-greyed-out {
  background-color: #d3d3d3;
  color: #a9a9a9;
  cursor: not-allowed;
}
.missing-date-adhesion {
  background-color: #ffeb3b; /* Jaune */
  color: #000;
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  cursor: not-allowed;
}
.btn-partial-paid {
  background-color: orange;
  color: white;
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.icon-paid {
  color: green;
}

.icon-not-paid {
  color: red;
}

.year-selector {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
