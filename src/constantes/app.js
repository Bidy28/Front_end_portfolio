import Logo from "@/assets/vue.svg";

export const APP = {
    logo: Logo,
    appName: import.meta.env.VITE_APP_NAME,
    fontSize: "12px",
    theme: "theme",
    locale: "fr",
    main: {
      style: {
        background: `linear-gradient(
                  217deg,
                  rgba(247, 247, 247, 0.8),
                  rgba(247, 247, 247, 0) 70.71%
              ),
              linear-gradient(
                  127deg,
                  rgba(196, 224, 243, 0.8),
                  rgba(233, 246, 255, 0) 70.71%
              ),
              linear-gradient(
                  336deg,
                  rgba(181, 184, 243, 0.8),
                  rgba(211, 213, 253, 0) 70.71%
              )`,
      },
    },
    menubar:{
      color:"primary"
    }
  };