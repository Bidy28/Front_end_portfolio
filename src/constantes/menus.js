import { ROUTES } from "@/constantes/routes";

export const MENUS = [
  {
    icon: "mdi-home",
    title: "home",
    href: ROUTES.home.path,
  },
  {
    key: "membres.index",
    icon: "mdi-account-group-outline",
    title: "membre.title",
    href: ROUTES.membre.path,
  },
  {
    key: "cotisation.payer",
    icon: "mdi mdi-currency-eur",
    title: "payment.title",
    href: ROUTES.payment.path,
  },
  {
    icon: "mdi mdi-wallet",
    title: "mes_payments.title",
    href: ROUTES.mes_payments.path,
  },
  {
    key: "autre_paiement",
    icon: "mdi mdi-cash-multiple",
    title: "sortie.title",
    href: ROUTES.sortie.path,
  },
  {
    key: "historique.index",
    icon: "mdi mdi-history",
    title: "historique.title",
    href: ROUTES.historique.path,
  },
  {
    key: "statistiques.total.entrees",
    icon: "mdi mdi-chart-line-variant",
    title: "statistique.title",
    href: ROUTES.statistique.path,
  },
  {
    icon: "mdi-bell",
    title: "notification.title",
    href: ROUTES.notification.path,
  },
  {
    icon: "mdi mdi-file-excel",
    title: "export.title",
    key: "export.index",
    href: ROUTES.export.path,
  },
  // {
  //   icon: "mdi mdi-file-import",
  //   title: "import.title",
  //   key:"import.users",
  //   href: ROUTES.import.path,
  // },
  {
    key: ["debutcotisation.save",],
    icon: "mdi mdi-cogs",
    title: "parametre.title",
    model: false,
    children: [
      {
        icon: "mdi mdi-application-cog",
        title: "Cotisation",
        href: ROUTES.parametre.path,
        key: 'debutcotisation.save',
      },
      {
        icon: "mdi mdi-arrow-expand-right",
        title: "entrer.title",
        key: "entree.create",
        href: ROUTES.entrer.path,
      },
      {
        icon: "mdi mdi-arrow-expand-left",
        title: "sortie_crud.title",
        key: "sortie.create",
        href: ROUTES.sortie_crud.path,
      }
    ],
  },

  {
    icon: "mdi-cog",
    title: "user.title",
    key: [
      'users.index', 'roles.index', 'permissions.index', "permissions.assign",
    ],
    model: false,
    children: [
      {
        icon: "mdi-account-group-outline",
        title: "user.all",
        key: "users.index",
        href: ROUTES.users.path,
      },
      {
        icon: "mdi-account-supervisor-circle-outline",
        title: "role.title",
        key: "roles.index",
        href: ROUTES.roles.path,
      },
      {
        icon: "mdi-pencil-box-outline",
        title: "permission.title",
        key: "permissions.index",
        href: ROUTES.permissions.path,
      },
      {
        icon: "mdi-pencil-box-outline",
        title: "autorisations.title",
        key: "permissions.assign",
        href: ROUTES.autorisations.path,
      },
      {
        icon: "mdi mdi-shape",
        title: "modules.title",
        key: "module.index",
        href: ROUTES.modules.path,
      },
      {
        icon: "mdi mdi-shape",
        title: "assigner_modules.title",
        key: "modules.assignedUsers",
        href: ROUTES.assigner_modules.path,
      },
      // {
      //   icon: "mdi-file-excel",
      //   title: "export.title",
      //   key: "export.index",
      //   href: ROUTES.export.path,
      // }
   
      //  ,
      // {
      //   icon: "mdi mdi-swap-horizontal", // Icône pour représenter une opération
      //   title: "gestion_operation.title",
      //   key: "",
      //   href: ROUTES.gestion_operation.path,
      // }
    ]
  }

];
