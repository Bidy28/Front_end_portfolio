<template>
  <Container title="Statistiques des Mouvements">

    <div class="solde-container">
      <p><strong>Solde : </strong>{{ solde }} Ar</p>
    </div>

    <div class="filters-container">
      <label>Année:</label>
      <select v-model="selectedYearDoughnut" @change="fetchDoughnutData">
        <option value="">Tous</option>
        <option v-for="year in availableYears" :key="year" :value="year">
          {{ year }}
        </option>
      </select>
      <label>Mois:</label>
      <select v-model="selectedMonth" @change="fetchDoughnutData">
        <option value="">Tous les mois</option>
        <option
          v-for="month in availableMonths"
          :key="month.value"
          :value="month.value"
        >
          {{ month.name }}
        </option>
      </select>
    </div>

   
    <div class="doughnut-chart-container">
      <template v-if="isLoadingDoughnut">
        <p>Chargement des données...</p>
      </template>
      <template v-else-if="hasErrorDoughnut">
        <p>Erreur lors du chargement des données.</p>
      </template>
      <Doughnut v-else :data="chartData" :options="chartOptions" />
    </div>

    <div class="filters-container">
      <label>Année pour la courbe :</label>
      <select v-model="selectedYearLineChart" @change="fetchLineChartData">
        <option v-for="year in availableYears" :key="year" :value="year">
          {{ year }}
        </option>
      </select>
    </div>

    <div class="line-chart-container">
      <Line
        v-if="yearlyData.datasets && yearlyData.datasets.length"
        :data="yearlyData"
        :options="lineChartOptions"
        class="line-chart"
      />
    </div>

    <div class="bar-chart-container">
      <Bar v-if="barChartData.labels && barChartData.labels.length" :data="barChartData" :options="barChartOptions" />
    </div>
  </Container>
</template>


<script setup>
import { ref, onMounted, computed } from "vue";
import { Doughnut, Line, Bar } from "vue-chartjs";
import {
  Chart as ChartJS,
  ArcElement,
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  PointElement,
} from "chart.js";
import Container from "@/components/Container/Container.vue";
import { Post, Get } from "../../http";

ChartJS.register(
  ArcElement,
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  PointElement
);

const rawData = ref({ totalEntrees: 0, totalSorties: 0 });
const yearlyData = ref({ labels: [], datasets: [] });
const barChartData = ref({ labels: [], datasets: [] });

const isLoadingDoughnut = ref(true);
const hasErrorDoughnut = ref(false);
const isLoadingLineChart = ref(true);
const hasErrorLineChart = ref(false);
const isLoadingBarChart = ref(true);
const hasErrorBarChart = ref(false);

const selectedYearDoughnut = ref(new Date().getFullYear());
const selectedYearLineChart = ref(new Date().getFullYear());
const selectedMonth = ref("");
const availableYears = ref([2025, 2024, 2023, 2022]);
const availableMonths = ref([
  { value: "01", name: "Janvier" },
  { value: "02", name: "Février" },
  { value: "03", name: "Mars" },
  { value: "04", name: "Avril" },
  { value: "05", name: "Mai" },
  { value: "06", name: "Juin" },
  { value: "07", name: "Juillet" },
  { value: "08", name: "Août" },
  { value: "09", name: "Septembre" },
  { value: "10", name: "Octobre" },
  { value: "11", name: "Novembre" },
  { value: "12", name: "Décembre" },
]);

const chartData = computed(() => {
  const totalEntrees = rawData.value.totalEntrees || 0;
  const totalSorties = rawData.value.totalSorties || 0;

  const validTotalEntrees = isNaN(totalEntrees) ? 0 : totalEntrees;
  const validTotalSorties = isNaN(totalSorties) ? 0 : totalSorties;

  return {
    labels: ["Entrées", "Sorties"],
    datasets: [
      {
        label: "Montants",
        data: [validTotalEntrees, validTotalSorties],
        backgroundColor: ["#4CAF50", "#FF5252"],
      },
    ],
  };
});

// Computed pour calculer le solde
const solde = computed(() => {
  const balance = rawData.value.totalEntrees - rawData.value.totalSorties;
  return balance.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
});

const fetchDoughnutData = async () => {
  isLoadingDoughnut.value = true;
  hasErrorDoughnut.value = false;

  try {
    const params = { year: selectedYearDoughnut.value };
    if (selectedMonth.value) {
      params.month = selectedMonth.value;
    } else {
      params.month = null;
    }

    const [entreesRes, sortiesRes] = await Promise.all([
      Post({ url: "/statistiques/total-entrees", data: params }),
      Post({ url: "/statistiques/total-sorties", data: params }),
    ]);

    if (entreesRes.status === 200 && sortiesRes.status === 200) {
      rawData.value.totalEntrees = entreesRes.data.total_entrees;
      rawData.value.totalSorties = sortiesRes.data.total_sorties;
    } else {
      hasErrorDoughnut.value = true;
    }
  } catch (error) {
    console.error("Erreur lors du chargement des statistiques :", error);
    hasErrorDoughnut.value = true;
  } finally {
    isLoadingDoughnut.value = false;
  }
};

const barChartOptions = {
  responsive: true,
  plugins: {
    legend: {
      position: "top",
    },
    title: {
      display: true,
      text: "Total des Entrées et Sorties par Année",
    },
  },
};

const lineChartOptions = {
  responsive: true,
  plugins: {
    legend: {
      position: "top",
    },
    tooltip: {
      mode: "index",
      intersect: false,
    },
  },
  scales: {
    x: {
      title: {
        display: true,
        text: "Mois",
      },
      ticks: {
        maxRotation: 90,
        minRotation: 45,
      },
    },
    y: {
      title: {
        display: true,
        text: "Valeur (en millions)",
      },
      beginAtZero: true,
    },
  },
};
const fetchBarChartData = async () => {
  isLoadingBarChart.value = true;
  hasErrorBarChart.value = false;

  try {
    const response = await Get({ url: "/statistiques" });
    const data = response.data;

    const years = Object.keys(data).reduce((acc, key) => {
      const yearMatch = key.match(/\d{4}$/);
      if (yearMatch) {
        acc.add(yearMatch[0]);  
      }
      return acc;
    }, new Set());

    const uniqueYears = Array.from(years).sort((a, b) => a - b);

    barChartData.value = {
      labels: uniqueYears,
      datasets: [
        {
          label: "Total Entrées",
          backgroundColor: "rgba(54, 162, 235, 0.5)",
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 1,
          // Extraction des données pour chaque année
          data: uniqueYears.map((year) => parseFloat(data[`total_entrees_${year}`]) || 0),
        },
        {
          label: "Total Sorties",
          backgroundColor: "rgba(255, 99, 132, 0.5)",
          borderColor: "rgba(255, 99, 132, 1)",
          borderWidth: 1,
          // Extraction des données pour chaque année
          data: uniqueYears.map((year) => parseFloat(data[`total_sorties_${year}`]) || 0),
        },
      ],
    };
  } catch (error) {
    console.error("Erreur lors du chargement des données pour le graphique en barres :", error);
    hasErrorBarChart.value = true;
  } finally {
    isLoadingBarChart.value = false;
  }
};


const fetchLineChartData = async () => {
  isLoadingLineChart.value = true;
  hasErrorLineChart.value = false;

  try {
    // Initialiser les étiquettes de mois (labels)
    const monthlyLabels = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const params = { year: selectedYearLineChart.value };
    console.log("Paramètre année:", params);

    const [entreesRes, sortiesRes] = await Promise.all([
      Post({ url: "/statistiques/total-entrees", data: params }),
      Post({ url: "/statistiques/total-sorties", data: params }),
    ]);

    if (entreesRes.status === 200 && sortiesRes.status === 200) {
      const entreesData = entreesRes.data.monthly_data || [];
      const sortiesData = sortiesRes.data.monthly_data || [];

      // Remplir les données de chaque mois pour l'année sélectionnée
      yearlyData.value = {
        labels: monthlyLabels,
        datasets: [
          {
            label: `Entrées ${selectedYearLineChart.value}`,
            data: monthlyLabels.map((_, index) => entreesData[index + 1] || 0),
            borderColor: "#4CAF50",
            fill: false,
          },
          {
            label: `Sorties ${selectedYearLineChart.value}`,
            data: monthlyLabels.map((_, index) => sortiesData[index + 1] || 0),
            borderColor: "#FF5252",
            fill: false,
          },
        ],
      };
    } else {
      hasErrorLineChart.value = true;
      console.log("Erreur dans les réponses des API");
    }
  } catch (error) {
    console.error(
      "Erreur lors du chargement des statistiques annuelles :",
      error
    );
    hasErrorLineChart.value = true;
  } finally {
    isLoadingLineChart.value = false;
  }
};

onMounted(() => {
  fetchDoughnutData();
  fetchLineChartData();
  fetchBarChartData();
});
</script>
<style scoped>
/* Conteneur pour le graphique Doughnut */
.doughnut-chart-container {
  max-width: 100%;
  margin: 30px auto;
  height: 300px;
  padding: 20px;
  border-radius: 8px;
  background-color: #f8f9fa;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);

  display: flex;            
  justify-content: center;   
  align-items: center;      
}


/* Conteneur pour le graphique Line */
.line-chart-container {
  max-width: 100%;
  margin: 30px auto;
  height: 700px;
  width: 80%;
  padding: 20px;
  border-radius: 8px;
  background-color: #ffffff;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

/* Conteneur pour le graphique Bar */
.bar-chart-container {
  max-width: 100%;
  margin: 30px auto; /* Marge pour séparer les conteneurs */
  height: 500px; /* Fixe la hauteur du graphique */
  width: 80%; /* Limite la largeur à 80% */
  padding: 20px;
  border-radius: 8px;
  background-color: #ffffff;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  overflow: hidden; /* Empêche le débordement */
}

/* Conteneur pour afficher le solde */
.solde-container {
  text-align: center;
  font-size: 1.5rem;
  margin-bottom: 20px;
  color: #2c3e50;
  font-weight: bold;
  padding: 20px;
  background-color: #ffffff;
  border: 1px solid #ccc;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

/* Conteneur pour les filtres */
.filters-container {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 30px; /* Ajout d'un espace sous les filtres */
  padding: 10px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

/* Style pour les labels et selecteurs */
.filters-container label {
  font-weight: bold;
  font-size: 1rem;
  color: #333;
}

.filters-container select {
  padding: 10px;
  font-size: 1rem;
  border: 1px solid #ccc;
  border-radius: 5px;
  transition: all 0.3s ease;
}

.filters-container select:hover {
  border-color: #4CAF50;
}

/* Responsiveness pour les petits écrans */
@media (max-width: 768px) {
  .line-chart-container, .bar-chart-container, .doughnut-chart-container {
    width: 100%; /* Ajuste la largeur des graphiques pour les petits écrans */
  }

  .filters-container {
    flex-direction: column; /* Filtres alignés verticalement */
    align-items: flex-start;
  }

  .filters-container label {
    margin-bottom: 8px;
  }

  .filters-container select {
    width: 100%;
  }
}
</style>
