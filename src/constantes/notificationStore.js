import { defineStore } from 'pinia';
import { Get, Post } from '../http';

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    notifications: [],
    unreadCount: 0,
  }),
  actions: {
    async fetchUnreadNotifications() {
      try {
        const response = await Get({
          url: `/unreadnotifications`,
        });
        this.notifications = response.data;
        this.unreadCount = this.notifications.length;
      } catch (error) {
        console.error("Erreur lors de la récupération des notifications non lues:", error);
      }
    },
    async markNotificationAsRead(notificationId) {
      try {
        await Post({
          url: `/makereadnotif`,
          data: { id: notificationId },
        });
        const notification = this.notifications.find(notif => notif.id === notificationId);
        if (notification) {
          notification.read_at = new Date();
        }
        this.notifications = this.notifications.filter(notif => !notif.read_at);
        this.unreadCount = this.notifications.length;
      } catch (error) {
        console.error("Erreur lors du marquage de la notification comme lue:", error);
      }
    },
  },
});
