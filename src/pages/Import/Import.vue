<script setup>
import { ref } from "vue";
import { Post, showMessage } from "../../http";
import Container from "@/components/Container/Container.vue";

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
    } else {
      showMessage("Erreur lors de l'importation du fichier.", "error");
    }
  } catch (error) {
    console.error(error);
    showMessage("Une erreur s'est produite lors de l'importation.", "error");
  }
};
</script>

<template>
  <Container>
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

      <button class="large-button" @click="importerCSV">Importer</button>
    </div>
  </Container>
</template>

<style scoped>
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
  background-color:  #608b84;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.large-button:hover {
  background-color: #608b84;
}
</style>
