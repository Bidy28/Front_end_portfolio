<script setup>
import { ref, reactive, onMounted, defineEmits } from "vue";
import Container from "@/components/Container/Container.vue";
import { Get, Post, showMessage,Delete ,Put} from "../../http";
import moment from "moment";
import { useNotificationStore } from "@/constantes/notificationStore";

const notificationStore = useNotificationStore();

const emit = defineEmits(['notification-read']);

const allNotifications = reactive([]);
const all = ref({});
const loading = ref(false);
const currentPage = ref(1);
const lastPage = ref(1);

const openDetail = async (id) => {
  console.log("Opening notification detail for ID:", id);
  try {
    const response = await Get({
      url: `/notification/${id}`,
    });
    // console.log("Notification detail response:", response.data);

    // Marquer la notification comme lue dans le backend
    await notificationStore.markNotificationAsRead(id);

    const notification = allNotifications.find(notif => notif.id === id);
    if (notification) {
      notification.read_at = new Date(); 
    }

    console.log("Emitting notification-read event with ID:", id);
    emit('notification-read', id);

  } catch (error) {
    console.error("Erreur lors de la récupération des détails de la notification:", error);
  }
};
const deleteNotification = async (id) => {
  try {
    const response = await Delete({
      url: `/notification/${id}`,
    });

    if(response.status === 200){
      const index = allNotifications.findIndex(notif => notif.id === id);
      if (index !== -1) {
        allNotifications.splice(index, 1);
        all.value = groupNotificationsByTime(allNotifications);
        showMessage('Notification supprimée','success');
      }
    }else{

    }
    

  } catch (error) {
    console.error("Erreur lors de la suppression de la notification:", error);
  }
};
const fetchAllNotifications = async (page = 1) => {
  loading.value = true;
  try {
    const response = await Get({
      url: `/allnotifications?page=${page}`,
    });
    const notifications = Object.values(response.data.data);
    allNotifications.push(...notifications);
    all.value = groupNotificationsByTime(allNotifications);

    currentPage.value = response.data.current_page;
    lastPage.value = response.data.last_page;
  } catch (error) {
    console.error("Erreur lors de la récupération des notifications:", error);
  } finally {
    loading.value = false;
  }
};

const groupNotificationsByTime = (notifications) => {
  const groupedNotifications = {};

  notifications.forEach((notification) => {
    const createdAt = timeAgo(notification.created_at);
    if (!groupedNotifications[createdAt]) {
      groupedNotifications[createdAt] = [];
    }
    groupedNotifications[createdAt].push(notification);
  });

  return groupedNotifications;
};

const loadNextPage = async ({ done }) => {
  if (currentPage.value < lastPage.value) {
    const nextPage = currentPage.value + 1;
    try {
      const response = await Get({
        url: `/allnotifications?page=${nextPage}`,
      });
      const notifications = Object.values(response.data.data);
      allNotifications.push(...notifications);
      all.value = groupNotificationsByTime(allNotifications);
      currentPage.value = response.data.current_page;
      lastPage.value = response.data.last_page;
      done("ok");
    } catch (error) {
      console.error("Erreur lors de la récupération des notifications:", error);
      done("empty");
    }
  } else {
    done("empty");
  }
};

const timeAgo = (date) => {
  return moment(date).fromNow();
};

onMounted(() => {
  console.log("NotificationListe component mounted.");
  fetchAllNotifications();
});
</script>

<template>
  <Container title="notification.title" type="short">
    <v-infinite-scroll mode="manual" @load="loadNextPage" class="mb-10">
      <template v-for="(n, index) in all" :key="index">
        <v-col cols="12">
          <v-card>
            <v-list lines="two">
              <v-list-subheader>{{ index }}</v-list-subheader>
              <template v-for="card in n" :key="card.id">
                <v-divider v-if="n !== 6" :key="`divider-${card.id}`" inset></v-divider>
                <v-list-item rounded="shaped" @click="openDetail(card.id)">
                  <template v-slot:prepend>
                    <v-icon color="grey-darken-1">mdi-bell</v-icon>
                  </template>
                  <template v-slot:append>
                    <v-btn
                      class="text-red"
                      @click.stop="deleteNotification(card.id)"
                      variant="text"
                      icon="mdi-delete"
                    ></v-btn>
                  </template>
                  <v-list-item-subtitle :class="card.read_at ? '' : 'font-weight-black'">
                    {{ card.data.message }}
                  </v-list-item-subtitle>
                </v-list-item>
              </template>
            </v-list>
          </v-card>
        </v-col>
      </template>

      <template v-slot:empty>
        <v-alert type="warning">{{ $t("notification.no_more") }} !</v-alert>
      </template>

      <template v-slot:load-more="{ props }">
        <v-btn variant="outlined" size="small" v-bind="props">{{
          $t("notification.read_more")
        }}</v-btn>
      </template>
    </v-infinite-scroll>
  </Container>
</template>
