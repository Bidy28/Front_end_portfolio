import { createRouter, createWebHistory } from 'vue-router';
import axios from 'axios'; 
import { API } from "@/constantes";
import { ROUTES } from "@/constantes";

import Home from "@/pages/Home/Home.vue";
import Login from "@/pages/Login/Login.vue";
import Users from "@/pages/Users/Users.vue";
import Layout from "@/pages/Layout/Layout.vue";
import NotFound from "@/pages/NotFound/NotFound.vue";
import NotificationsListe from "@/pages/Notifications/Notifications.vue";
import { Get } from '../http';

const routes = [
  {
    path: ROUTES.home.path,
    component: Layout,
    children: [
      {
        path: ROUTES.home.path,
        name: ROUTES.home.name,
        component: Home,
      },
      {
        path: ROUTES.users.path,
        name: ROUTES.users.name,
        component: Users,
      },
      {
        path: ROUTES.notification.path,
        name: ROUTES.notification.name,
        component: NotificationsListe,
      },
      {
        path: ROUTES.roles.path,
        name: ROUTES.roles.name,
        component: () => import("@/pages/Roles/Roles.vue"),
      },
      {
        path: ROUTES.permissions.path,
        name: ROUTES.permissions.name,
        component: () => import("@/pages/Permissions/Permissions.vue"),
      },
      {
        path: ROUTES.autorisations.path,
        name: ROUTES.autorisations.name,
        component: () => import("@/pages/Permissions/Gestion_permission.vue"),
      },
      {
        path: '/notification-list-page/:id',
        name: 'notification-list-page',
        component: NotificationsListe,
      },
      {
        path: ROUTES.profile.path,
        name: ROUTES.profile.name,
        component: () => import("@/pages/Profil/Profil.vue"),
      },
      {
        path: ROUTES.membre.path,
        name: ROUTES.membre.name,
        component: () => import("@/pages/Membre/Liste_membre.vue"),
      },
      {
        path: ROUTES.payment.path,
        name: ROUTES.payment.name,
        component: () => import("@/pages/Payments/Payer_cotisation.vue"),
      },
      {
        path: ROUTES.parametre.path,
        name: ROUTES.parametre.name,
        component: () => import("@/pages/Parametre/Parametre.vue"),
      },
      {
        path: ROUTES.historique.path,
        name: ROUTES.historique.name,
        component: () => import("@/pages/Historique/All_historique.vue"),
      },
      {
        path: ROUTES.sortie.path,
        name: ROUTES.sortie.name,
        component: () => import("@/pages/Sortie/Sortie_argent.vue"),
      },
      {
        path: ROUTES.statistique.path,
        name: ROUTES.statistique.name,
        component: () => import("@/pages/Statistiques/Statistique.vue"),
      }, 
      {
        path: ROUTES.entrer.path,
        name: ROUTES.entrer.name,
        component: () => import("@/pages/Parametre/Entrer.vue"),
      },
      {
        path: ROUTES.sortie_crud.path,
        name: ROUTES.sortie_crud.name,
        component: () => import("@/pages/Parametre/Sortie.vue"),
      },
      {
        path: ROUTES.export.path,
        name: ROUTES.export.name,
        component: () => import("@/pages/Export/Liste_export.vue"),
      },
      {
        path: ROUTES.import.path,
        name: ROUTES.import.name,
        component: () => import("@/pages/Import/Import.vue"),
      },
      {
        path: ROUTES.modules.path,
        name: ROUTES.modules.name,
        component: () => import("@/pages/Modules/Liste.vue"),
      },
      {
        path: ROUTES.assigner_modules.path,
        name: ROUTES.assigner_modules.name,
        component: () => import("@/pages/Modules/Assignation.vue"),
      },
      {
        path: ROUTES.mes_payments.path,
        name: ROUTES.mes_payments.name,
        component: () => import("@/pages/Payments/Mes_payments.vue"),
      },
      {
        path: ROUTES.gestion_operation.path,
        name: ROUTES.gestion_operation.name,
        component: () => import("@/pages/Operations/Gestion_operation.vue"),
      },
    ],
  },
  

  {
    path: ROUTES.login.path,
    name: ROUTES.login.name,
    component: Login,
  },
  {
    path: ROUTES.notfound.path,
    name: ROUTES.notfound.name,
    component: NotFound,
  },
  {
    path: ROUTES.inscription.path,
    name: ROUTES.inscription.name,
    component: () => import("@/pages/inscription/Inscription.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});




router.beforeEach(async (to, from) => {
  const token = localStorage.getItem("token");
  const isAuthenticated = !!token;

  // Si l'utilisateur est connecté et tente d'accéder à la page de login, redirigez-le vers l'accueil
  if (isAuthenticated && to.name === ROUTES.login.name) {
      return { name: ROUTES.home.name };
  }

  // Si l'utilisateur n'est pas authentifié et tente d'accéder à une page protégée
  if (!isAuthenticated && to.name !== ROUTES.login.name && to.name !== ROUTES.inscription.name) {
      return { name: ROUTES.login.name };
  }

  if (isAuthenticated) {
      const response = await Get({ url: '/me' });
      if (response.data.error) {
          console.error('Token invalide ou expiré:', response.data.error);
          localStorage.removeItem("token"); // Déconnexion
          localStorage.removeItem("refresh_token"); // Déconnexion
          localStorage.setItem("pusherTransportTLS", ""); // Déconnexion
          localStorage.setItem("profile_photo_url",""); // Déconnexion
          localStorage.setItem("permissions",""); // Déconnexion
          localStorage.setItem("name",""); // Déconnexion

          return { name: ROUTES.login.name };
      } else {
          localStorage.setItem('name', response.data.name);
          localStorage.setItem('profile_photo_url', response.data.profile_photo_url);
      }
  }
});

export default router;
