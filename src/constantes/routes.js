export const ROUTES = {
    home: {
      path: "/",
      name: "home",
    },
    login: {
      path: "/login",
      name: "login",
    },
    notfound:{
      path:"/:pathMatch(.*)*",
      name:"notfound"
    },
    users:{
      path:"/users",
      name:"users"
    },
    notification:{
      path:"/notifications",
      name:"notifications"
    },
    roles:{
      path:"/roles",
      name:"roles"
    },
    permissions:{
      path:"/permissions",
      name:"permissions",
    },
    inscription:{
      path:"/inscription",
      name:"inscription"
    },
    autorisations:{
      path: "/autorisations",
      name: "autorisations"
    },
    profile:{
      path: "/profile",
      name: "/profile"
    },
    membre:{
      path: "/membre",
      name:"/membre"
    },
    payment:{
      path: "/payment",
      name: "/payment"
    },
    parametre:{
      path: "/parametre",
      name: "/parametre"
    },
    historique:{
      path: "/historique",
      name: "/historique"
    },
    sortie:{
      path: "/sortie",
      name: "/sortie"
    },
    statistique:{
      path: "/statistique",
      name: "/statistique"
    },
    entrer:{
      path: "/entrer",
      name: "/entrer"
    },
    sortie_crud:{
      path: "/sortie_crud",
      name: "/sortie_crud"
    },
    export:{
      path: "/export",
      name: "/export",
    },
    import:{
      path: "/import",
      name:"/import",
    },
    modules:{
      path:"/modules",
      name:"/modules",
    },
    assigner_modules:{
      path:"/assigner_modules",
      name:"/assigner_modules",
    },
    mes_payments: {
      path: "/mes_payments",
      name: "/mes_payments"
    }
    ,
    gestion_operation: {
      path: "/gestion_operation",
      name: "/gestion_operation"
    }


  };