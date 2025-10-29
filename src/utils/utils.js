import { ROUTES } from "@/constantes";

// Vérifie si l'utilisateur a une permission spécifique
export const hasPermission = (permission, allPermissions = []) => {
  if (allPermissions.length === 0) {
    return false;
  }
  return allPermissions.includes(permission);
};

// Vérifie une liste de permissions (peut être un tableau ou une chaîne)
export const checkPermissions = (keys, allPermissions = []) => {
  if (allPermissions.length === 0) {
    return false;
  }
  if (Array.isArray(keys)) {
    if (keys.length === 0) {
      return true;
    }
    return keys.some(key => hasPermission(key, allPermissions));
  } else {
    return hasPermission(keys, allPermissions);
  }
};

// Récupère le token depuis le localStorage
export const getToken = (name = "token") => {
  return localStorage.getItem(name);
};

// Enregistre le token dans le localStorage
export const setToken = (token, name = 'token') => {
  localStorage.setItem(name, token);
}

// Supprime le token du localStorage
export const removeToken = (name = 'token') => {
  localStorage.removeItem(name);
};



// Déconnecte l'utilisateur en supprimant le token et en redirigeant vers la page de login
export const logout = () => {
  removeToken();
  removeToken('permissions');
  removeToken('refresh_token');
  localStorage.setItem("pusherTransportTLS", ""); // Déconnexion
  localStorage.setItem("profile_photo_url", ""); // Déconnexion
  localStorage.setItem("permissions", ""); // Déconnexion
  localStorage.setItem("name", ""); // Déconnexion


  window.location.href = ROUTES.login.path;
}
