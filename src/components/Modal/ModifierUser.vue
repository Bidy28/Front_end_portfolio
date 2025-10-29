<script setup>
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { defineExpose , defineEmits } from "vue";

const { t } = useI18n();

const dial = ref(false);
const form = ref({});

const showMineModif = (user = {}) => {
  form.value = { ...user };
  dial.value = true;
};

const emit = defineEmits(["save", "cancel"]);


const resetForm = () => {
  form.value = {};
  dial.value = false;
  emit("cancel");
};

defineExpose({
  showMineModif,
});

const emitSubmit = () => {
  emit("save", form.value);
  const eventPayload = { ...form.value };
  resetForm();
  emit("submit", eventPayload);
};
</script>

<template>
  <v-dialog v-model="dial" persistent :width="500">
    <v-card>
      <v-toolbar :height="40">
        <v-toolbar-title>{{ t('Modifier un Utilisateur') }}</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-icon @click="resetForm">mdi-close-circle</v-icon>
      </v-toolbar>
      <v-form>
        <v-container>
          <v-row>
            <v-col>
              <v-text-field
                hide-details
                variant="outlined"
                :label="t('Name')"
                v-model="form.name"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col>
              <v-text-field
                prepend-inner-icon="mdi-mail"
                hide-details
                variant="outlined"
                :label="t('Email')"
                v-model="form.email"
              ></v-text-field>
            </v-col>
          </v-row>
         
          <v-row>
            <v-col cols="12" md="4" sm="6" class="d-flex justify-end">
              <v-btn color="primary" rounded="sm" size="s-large" block @click="emitSubmit">
                {{ t('Modifier') }}
              </v-btn>
            </v-col>
            <v-col cols="12" md="4" sm="6" class="d-flex justify-end">
              <v-btn color="error" rounded="sm" size="s-large" block @click="resetForm">
                {{ t('Annuler') }}
              </v-btn>
            </v-col>
          </v-row>
        </v-container>
      </v-form>
    </v-card>
  </v-dialog>
</template>



<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-content {
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  min-width: 400px;
}

.form-group {
  margin-bottom: 15px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
}

button {
  padding: 8px 16px;
  margin-left: 10px;
}

button[type="submit"] {
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 5px;
}

button[type="button"] {
  background-color: #f44336;
  color: white;
  border: none;
  border-radius: 5px;
}
</style>
