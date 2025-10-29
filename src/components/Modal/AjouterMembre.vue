<script setup>
import { defineExpose, onMounted, defineEmits } from "vue";
import { ref } from "vue";
import { Get, Post, showMessage } from "../../http";

const roles = ref([]);
const dial = ref(false);
const rules = {
  required: (value) => !!value || "Required.",
  min: (v) => v.length >= 8 || "Min 8 characters",
};
const loading = ref(false);

const resetForm = () => {
  dial.value = false;
  newMember.value = {};
};
const showconfirmPassword = ref(false);
const showPassword = ref(false);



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

const emit = defineEmits(["fetchmembre"]);

const newMember = ref({
  name: "",
  email: "",
  password: "",
  role: "",
  dateAdhesion: "",
  dateEmbauche: "",
  poste: "",
});

const showMine = () => {
  dial.value = true;
};

const addMember = async () => {
  loading.value = true;
  if(newMember.value.password !== newMember.value.confirmpassword){
    showMessage("Les mots de passe ne correspondent pas", "error");
    loading.value = false;
    return;
  }

  console.log("oay lelena");

  try {
    const registerResponse = await Post({
      url: `/register`,
      data: newMember.value,
    });

    if (registerResponse.status === 200) {
      console.log("Lelike");
      showMessage("Inscription réussie !", "success");
      resetForm();
      emit("fetchmembre");
    } else {
      console.error(
        "Erreur d'inscription :",
        registerResponse.data?.error || "Une erreur s'est produite"
      );
    }
  } catch (error) {
    console.error(
      "Erreur d'inscription :",
      error.response?.data?.error || error.message
    );
  } finally {
    loading.value = false;
  }
};

defineExpose({
  showMine,
});

onMounted(() => {
  fetchRoles();
});
</script>
<template>
  <v-dialog v-model="dial" persistent :width="500">
    <v-card>
      <div class="modal-content">
        <v-toolbar :height="40">
          <v-toolbar-title>Ajouter un membre</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-icon @click="resetForm">mdi-close-circle</v-icon>
        </v-toolbar>
        <form @submit.prevent="addMember">
          <v-container>
            <v-row>
            <!-- Nom -->
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="newMember.name"
                label="Nom"
                placeholder="Nom complet"
                required
                outlined
              />
            </v-col>

            <!-- E-mail -->
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="newMember.email"
                label="E-mail"
                placeholder="Adresse e-mail"
                type="email"
                required
                outlined
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="newMember.poste"
                label="Poste"
                placeholder="Poste occupé"
                outlined
              />
            </v-col>

            <!-- Date d'embauche -->
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="newMember.dateEmbauche"
                label="Date d'embauche"
                type="date"
                outlined
              />
            </v-col>

            <!-- Date d'adhésion -->
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="newMember.dateAdhesion"
                label="Date d'adhésion"
                type="date"
                outlined
              />
            </v-col>

            <!-- Rôle -->
            <v-col cols="12" sm="6">
              <v-select
                v-model="newMember.role"
                :items="[{ id: null, name: 'Sélectionner un rôle' }, ...roles]"
                item-value="id"
                item-title="name"
                label="Rôle"
                outlined
              />
            </v-col>

            <!-- Mot de passe -->
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="newMember.password"
                :type="showPassword ? 'text' : 'password'"
                label="Mot de passe"
                placeholder="Mot de passe"
                outlined
                required
                prepend-inner-icon="mdi-lock"
                :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
                :rules="[rules.required, rules.min]"
                @click:append-inner="showPassword = !showPassword"
              >
              </v-text-field>
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="newMember.confirmpassword"
                :type="showconfirmPassword ? 'text' : 'password'"
                @click:append-inner="showconfirmPassword = !showconfirmPassword"
                label="Confirmer le mot de passe "
                placeholder="Confirmer Mot de passe"
                outlined
                required
                prepend-inner-icon="mdi-lock"
                :append-inner-icon="
                  showconfirmPassword ? 'mdi-eye-off' : 'mdi-eye'
                "
                :rules="[rules.required, rules.min]"
              >
              </v-text-field>

              <div class="modal-actions">
            <v-btn
              type="submit"
              color="primary"
              :loading="loading"
              class="mr-4"
              :disabled="loading"
            >
              {{ loading ? "Ajout en cours..." : "Ajouter" }}
            </v-btn>
            <v-btn color="#b00020" @click="resetForm"> Annuler </v-btn>
          </div>
            </v-col>
          </v-row>
          </v-container> 
          

        
        </form>
      </div>
    </v-card>
  </v-dialog>
</template>
