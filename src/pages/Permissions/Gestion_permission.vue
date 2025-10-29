<template>
  <Container title="Permission" type="long">
    <div>
      <div>
        <label for="role-select">Sélectionnez un rôle :</label>
        <select
          id="role-select"
          v-model="selectedRoleId"
          @change="fetchAssignedPermissions"
        >
          <option v-for="role in rolesList" :key="role.id" :value="role.id">
            {{ role.name }}
          </option>
        </select>
        <button class="btn btn-add" @click="assignPermissions">Assigner</button>
        <v-data-table
          height="75vh"
          fixed-header
          :page="page"
          :items-per-page="itemsPerPage"
          class="elevation-1 px-6"
          :headers="headers"
          :items="paginatedPermissions"
          hide-default-footer
        >
          <template v-slot:item.assign="{ item }">
            <input type="checkbox" v-model="item.assigned" />
          </template>

          <template v-slot:bottom>
            <div class="text-center pt-2">
              <v-pagination v-model="page" :length="pageCount"></v-pagination>
            </div>
          </template>
         
        </v-data-table>

       
      </div>
    </div>
  </Container>
</template>

<script setup>
import Container from "@/components/Container/Container.vue";
import { ref, onMounted, watch, computed } from "vue";
import { useI18n } from "vue-i18n";
import { Get, Post, showMessage } from "../../http";
import { fetchRoles } from "../../constantes/fonction";

const { t } = useI18n();
const itemsPerPage = ref(100); 
const page = ref(1); 
const headers = [
  { title: t("Name"), key: "description" },
  { title: t("Clé"), key: "name" },
  { title: t("Assigner"), key: "assign", sortable: false },
];

const permission = ref([]); 
const rolesList = ref([]); 
const selectedRoleId = ref(null); 

const fetchPermission = async () => {
  try {
    const response = await Get({ url: `/permission` });
    if (Array.isArray(response.data.permissions)) {
      permission.value = response.data.permissions.map(perm => ({ ...perm, assigned: false })); // Initialisez 'assigned' à false
    } else {
      console.error("Les permissions récupérées ne sont pas sous forme de tableau");
      permission.value = [];
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des permissions:", error);
    permission.value = [];
  }
};

// Fonction pour récupérer les rôles
const fetchRolesList = async () => {
  try {
    const response = await fetchRoles();
    rolesList.value = response; 
  } catch (error) {
    console.error("Erreur lors de la récupération des rôles:", error);
  }
};

// Fonction pour récupérer les permissions assignées à un rôle
const fetchAssignedPermissions = async () => {
  if (!selectedRoleId.value) return; // Vérifiez si un rôle est sélectionné
  try {
    const response = await Get({
      url: `/roles/${selectedRoleId.value}/permissions`,
    });
    const assignedPermissionIds = response.data.permission_ids || [];

    permission.value.forEach((perm) => {
      perm.assigned = assignedPermissionIds.includes(perm.id);
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des permissions assignées:", error);
  }
};

// Fonction pour assigner les permissions à un rôle
const assignPermissions = async () => {
  try {
    const assignedPermissionIds = permission.value
      .filter((perm) => perm.assigned)
      .map((perm) => perm.id);

    const response = await Post({
      url: `/roles/${selectedRoleId.value}/assign-permissions`,
      data: { permission_ids: assignedPermissionIds },
    });

    if (response.status === 200) {
      showMessage("Permissions assignées avec succès.", "success");
    } else {
      showMessage("Erreur lors de l'assignation des permissions.", "error");
    }
  } catch (error) {
    console.error("Erreur lors de l'assignation des permissions:", error.response?.data || error);
    showMessage("Erreur lors de l'assignation des permissions.", "error");
  }
};

const paginatedPermissions = computed(() => {
  const start = (page.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return permission.value.slice(start, end);
});

const pageCount = computed(() => {
  return Math.ceil(permission.value.length / itemsPerPage.value);
});

watch(selectedRoleId, (newRoleId) => {
  if (newRoleId) {
    fetchAssignedPermissions();
  } else {
    permission.value.forEach((perm) => (perm.assigned = false));
  }
});

onMounted(() => {
  fetchPermission();
  fetchRolesList();
});
</script>

<style scoped>
.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}
label {
  display: block;
  margin-bottom: 10px;
  font-weight: bold;
}
select {
  width: 100%;
  padding: 10px;
  margin-bottom: 20px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
.v-data-table {
  margin-bottom: 20px;
}
.btn-add {
  padding: 10px 20px;
  background-color:#608b84;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>
