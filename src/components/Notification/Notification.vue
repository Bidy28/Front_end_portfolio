<template>
  <v-menu v-model="menu" :close-on-content-click="false" transition="scale-transition">
    <template v-slot:activator="{ props }">
      <v-icon
        icon="mdi-bell"
        class="mx-1"
        v-bind="props"
        v-if="notifications.length === 0"
      ></v-icon>
      <v-badge v-else :content="notifications.length" color="error">
        <v-icon icon="mdi-bell" v-bind="props"></v-icon>
      </v-badge>
    </template>

    <NotificationListe
      :notifications="notifications"
      @notification-read="handleNotificationRead"
      @close-menu="handleCloseMenu"
    ></NotificationListe>
  </v-menu>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import NotificationListe from "@/components/Notification/NotificationListe.vue";
import { useNotificationStore } from "@/constantes/notificationStore";
import axios from "axios";
import { API } from "@/constantes";


const notificationStore = useNotificationStore();
const notifications = ref([]);
const menu = ref(false);
const userId = ref(null);

const fetchUnreadNotifications = async () => {
  console.log("Fetching unread notifications...");
  await notificationStore.fetchUnreadNotifications();
  notifications.value = notificationStore.notifications;
  console.log("Unread notifications:", notifications.value);
};

const handleNotificationRead = async (notificationId) => {
  console.log("Handling notification read:", notificationId);
  await notificationStore.markNotificationAsRead(notificationId);
  notifications.value = notificationStore.notifications;
  console.log("Updated notifications after read:", notifications.value);
};

const handleCloseMenu = async () => {
  console.log("Closing menu...");
  await fetchUnreadNotifications();
  menu.value = false;
  console.log("Menu closed and notifications fetched.");
};

const fetchCurrentUser = async () => {
  try {
    const token = localStorage.getItem('token'); 
    const response = await axios.get(`${API.back_api}/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    // console.log('Token valide:', response.data);
    userId.value = response.data.id; 
  } catch (error) {
    console.error("Erreur lors de la récupération des informations de l'utilisateur:", error);
  }
};

onMounted(async () => {
  // console.log("TopBar component mounted.");
  await fetchCurrentUser();
  fetchUnreadNotifications();

  if (userId.value) {
    Echo.private(`App.Models.User.${userId.value}`).notification((data) => {
      // console.log("New notification received:", data);
      fetchUnreadNotifications();
    });
  }
});

watch(() => notificationStore.notifications, (newNotifications) => {
  // console.log("Notifications updated in store:", newNotifications);
  notifications.value = newNotifications;
});
</script>
