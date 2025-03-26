// Définition des endpoints API pour les données de référence
export const API_ENDPOINTS = {
  // API externe pour les pays - utiliser une API alternative plus fiable
  COUNTRIES: "https://restcountries.com/v3.1/all?fields=cca2,name,flag,idd" as const,
  // Nous n'avons pas d'API externe valide pour les industries et les tailles d'entreprise,
  // donc nous allons utiliser des données mock
}

