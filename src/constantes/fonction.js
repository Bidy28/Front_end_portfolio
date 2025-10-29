import { Get, Post, Put, Delete } from "../http"; // Importez les méthodes nécessaires

// Fonction pour récupérer les rôles
export const fetchRoles = async () => {
  try {
    const response = await Get({
      url: `/roles`,
    });
    return response.data; // Retournez directement les données
  } catch (error) {
    console.error("Erreur lors de la récupération des rôles:", error);
    return []; // Retournez un tableau vide en cas d'erreur
  }
};