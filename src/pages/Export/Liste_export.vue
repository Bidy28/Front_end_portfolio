<template>
  <Container>
    <v-row>
      <v-col cols="12">
        <v-data-table
          :headers="headers"
          :items="paginatedExports"
          :items-per-page="itemsPerPage"
          :page.sync="page"
          class="elevation-2"
          no-data-text="Aucun export disponible"
          hide-default-footer
        >
          <template v-slot:[`item.name`]="{ item }">
            <span>{{ item.split("/").pop() }}</span>
          </template>

          <template v-slot:item.actions="{ item }">
            <v-btn
              color="secondary"
              @click="viewExport(item)"
              size="small"
              class="ma-2"
            >
              Afficher
            </v-btn>
          </template>

          <template v-slot:bottom>
            <div class="d-flex justify-center py-3">
              <v-pagination
                v-model="page"
                :length="pageCount"
                circle
              ></v-pagination>
            </div>
          </template>
        </v-data-table>
      </v-col>
    </v-row>

    <v-dialog
      v-model="isDialogOpen"
      fullscreen
      :scrim="false"
      transition="dialog-bottom-transition"
    >
      <v-card>
        <v-card-title>
          <span class="text-h6">Aperçu du fichier</span>
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            icon
            @click="downloadPreview"
            :disabled="!currentFile"
            class="mr-2"
            v-if="currentFile"
          >
            <v-icon>mdi-download</v-icon>
          </v-btn>
          <v-btn icon @click="isDialogOpen = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <template v-if="content && typeFile === 'excel'">
            <vue-office-excel
              :src="content"
              style="height: 80vh"
              @rendered="onFileRendered"
              @error="onFileError"
            />
          </template>
          <div v-else>
            <p>Le fichier sélectionné n'est pas supporté pour l'affichage.</p>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>
  </Container>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { Get, Post } from "../../http";
import Container from "@/components/Container/Container.vue";
import VueOfficeExcel from "@vue-office/excel";
import "@vue-office/excel/lib/index.css";

const exports = ref([]);
const page = ref(1);
const itemsPerPage = ref(5);
const isDialogOpen = ref(false);
const currentFile = ref(null);
const content = ref(null);
const typeFile = ref(null);

// Table headers
const headers = [
  { title: "Nom du fichier", align: "start", value: "name" },
  { title: "Actions", align: "center", value: "actions" },
];

// Fetch exports from the API
const fetchExports = async () => {
  try {
    const response = await Get({ url: "/exports" });
    exports.value = response.data;
  } catch (error) {
    console.error("Erreur lors du chargement des exports:", error);
  }
};

const downloadPreview = () => {
  if (fichier.value) {
    // Crée un Blob à partir du fichier
    const blob = new Blob([fichier.value]);
    const href = window.URL.createObjectURL(blob);

    // Crée un élément <a> pour initier le téléchargement
    const anchorElement = document.createElement("a");
    anchorElement.href = href;
    anchorElement.download = currentFile.value.split("/").pop(); // Utilise le nom du fichier actuel
    anchorElement.style.display = "none";

    document.body.appendChild(anchorElement);
    anchorElement.click();

    document.body.removeChild(anchorElement);
    window.URL.revokeObjectURL(href);
  } else {
    console.error("Aucun fichier à télécharger.");
  }
};

const fichier = ref(null);

const viewExport = async (file) => {
  currentFile.value = file;

  try {
    const fileName = file.split("/").pop();
    const response = await Post({
      url: `/exports/content`,
      data: { fileName: fileName },
      responseType: "arraybuffer", // Reçoit un contenu binaire
    });

    if (response.data) {
      const excelExtensions = ["xls", "xlsx", "xlsm"];
      const fileExtension = file.split(".").pop().toLowerCase();
      const buffer = response.data;

      fichier.value = buffer; // Stocke le contenu brut dans la variable `fichier`

      const reader = new FileReader();

      reader.onload = () => {
        content.value = reader.result;

        if (excelExtensions.includes(fileExtension)) {
          typeFile.value = "excel";
        }

        isDialogOpen.value = true;
      };

      const blob = new Blob([buffer]);
      reader.readAsArrayBuffer(blob);
    } else {
      console.log("Fichier introuvable");
    }
  } catch (error) {
    console.error("Erreur lors de la récupération du fichier:", error);
  }
};

const paginatedExports = computed(() => {
  const start = (page.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return exports.value.slice(start, end);
});

const pageCount = computed(() =>
  Math.ceil(exports.value.length / itemsPerPage.value)
);

// Event handlers
const onFileRendered = () => {
  console.log("Le fichier a été rendu avec succès.");
};

const onFileError = () => {
  console.error("Erreur lors du rendu du fichier.");
};

// Fetch exports on component mount
onMounted(() => {
  fetchExports();
});
</script>

<style scoped>
.v-card {
  margin: 10px;
}

.v-data-table {
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.v-btn {
  font-weight: bold;
  text-transform: uppercase;
}

.v-pagination {
  margin-top: 20px;
}
</style>
