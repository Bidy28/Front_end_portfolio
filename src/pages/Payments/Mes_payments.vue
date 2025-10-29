<template>
  <Container title="">
    <div class="table-container">
      <h3>Mes Paiements</h3>
      <br />
      <div class="year-selector">
        <v-combobox
          v-model="year"
          :items="years"
          @update:modelValue="onYearChange"          
          label="Sélectionner l'Année"
        >
        </v-combobox>
      </div>

      
    
      <table class="payment-table">
        <thead>
          <tr>
            <th>Membre</th>
            <th v-for="month in mois" :key="month">{{ month }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in paiements" :key="user.id">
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
                    v-if="
                      isPaid(user, mois.indexOf(month) + 1, selectedYear)
                    "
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
                    {{ getMontantRestant(user,`${mois.indexOf(month) + 1}-${selectedYear}`) }}
                    AR)
                  </span>
                </template>
              </div>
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
  </Container>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { Get, Post, showMessage  } from "../../http";
import Container from "@/components/Container/Container.vue";
import { useLoading } from 'vue-loading-overlay';
import 'vue-loading-overlay/dist/css/index.css';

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
const montantsRestants = ref({});
const connectedUserRole = ref(null);
const paiements = ref([]);

const search = ref("");

const filteredUsers = computed(() => {
  const searchTerm = search.value.trim().toLowerCase();
  if (!searchTerm) return users.value;
  // console.log("users", users.value);
  return users.value.filter((user) =>
    user.name.toLowerCase().includes(searchTerm)
  );
});


const onYearChange = async (selectedYear) => {
  year.value = selectedYear;
  await listePayments();
};

const getMontantRestant = (user,moisAnnee) => {
  console.log(user.montantRestantPerMonth[moisAnnee]);
    return user.montantRestantPerMonth[moisAnnee] || null; 
    
}
const fetchYears = () => {
  const currentYear = new Date().getFullYear();
  years.value = [];
  for (let i = -20; i <= 20; i++) {
    years.value.push(currentYear + i);
  }
};

const setYear = (e) => {
  year.value = e;
};

const listePayments = async () => {
  const loader = $loading.show();
  
  

  try {
    // console.log("year", year.value);
    selectedYear.value =  year.value;
    const response = await Get({ url: `/payments/${year.value}/user` });
    if (response.status === 200) {
      
      paiements.value = response.data;
      
    }
    else {
      showMessage("Impossible de récupérer les paiements.", "error");
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des paiements:", error);
  }finally {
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

  if (!user || !Array.isArray(user.operations) || user.operations.length === 0) {
    return false;
  }

  return user.operations.some(
    (payment) =>
      payment.mois == month &&
      payment.annee == year &&
      payment.is_partial == 0
  );
};

const isPartialPayment = (user, month, year) => {
 
  if (!user || !Array.isArray(user.operations) || user.operations.length === 0) {
    return false;
  }

  return user.operations.some(
    (payment) =>
      payment.mois == month &&
      payment.annee == year &&
      payment.is_partial == 1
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
    currentUser.value = users.value.find((user) => user.id === userId);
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
    alert("Veuillez remplir tous les champs correctement.");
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
