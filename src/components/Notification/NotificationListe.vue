<script setup>
import { inject } from "vue";
import { useRouter } from "vue-router";
import { ROUTES } from "@/constantes";
import { Post, showMessage } from "../../http";

const router = useRouter();
const emit = defineEmits(["close-menu", "notification-read"]);

const props = defineProps({
  notifications: {
    type: Array,
    default: () => [],
  },
});

const showNotification = async (notif) => {
  try {
    const data = { id: notif };
    await Post({
      url: "/makereadnotif",
      data: data,
    });
    router.push({ name: 'notification-list-page', params: { id: notif } });
    emit("close-menu");
    emit("notification-read"); 
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la notification:", error);
  }
};

const readAllNotification = () => {
  router.push(ROUTES.notification.path);
  emit("close-menu");
};

const markAll = async () => {
  try {
    const response = await Post({
      url: "/markallnotifications",
    });

    if(response.status === 200){
      showMessage('Les notifications sont tous marquées comme lues', 'success');
      props.notifications.forEach(notif => {
      notif.read_at = new Date();
    });
    emit("notification-read"); 
    }
  } catch (error) {
    console.error("Erreur lors du marquage de toutes les notifications comme lues:", error);
  }
};

const isLargeScreen = inject("isLargeScreen");
</script>

<template>
  <v-card min-width="300" max-width="330" v-if="isLargeScreen">
    <v-card-text class="text-center font-weight-black py-1">Notification</v-card-text>
    <v-divider></v-divider>

    <!-- Liste des notifications -->
    <v-list dense>
      <v-list-item
        v-for="(notif, i) in notifications"
        :key="i"
        :title="notif?.data?.message || 'Aucun message disponible'"
        class="py-0"
        @click="showNotification(notif.id)"
      >
        <template v-slot:prepend>
          <v-icon color="primary">mdi-message-bulleted</v-icon>
        </template>

        <template v-slot:append>
          <v-label>{{ $filters.timeAgo(notif.created_at) }}</v-label>
        </template>
      </v-list-item>

      <v-list-item
        class="text-center mx-auto my-auto"
        v-if="notifications.length == 0"
        :subtitle="$t('notification.not')"
      >
      </v-list-item>

      <v-divider></v-divider>
    </v-list>

    <v-card-subtitle class="font-weight-bold py-0">
      <v-row>
        <v-col class="my-n1 px-0">
          <v-list-item @click="markAll">
            {{ $t("notification.mark") }}
            <v-icon icon="mdi-checkbox-marked-outline"></v-icon>
          </v-list-item>
        </v-col>

        <v-col class="my-n1 px-0">
          <v-list-item @click="readAllNotification">
            {{ $t("notification.read") }}
            <v-icon icon="mdi-eye"></v-icon>
          </v-list-item>
        </v-col>
      </v-row>
    </v-card-subtitle>
  </v-card>
</template>
