export type Language = "en" | "fr"

export const translations = {
  en: {
    // Common
    "app.name": "Webinova",
    "app.description": "Your complete solution for webinar and online event management",

    // Navigation
    "nav.home": "Home",
    "nav.clients": "Client List",
    "nav.plans": "Plans",
    "nav.addClient": "Add Client",
    "nav.logout": "Log Out",

    // Auth
    "auth.login": "Login",
    "auth.signup": "Sign Up",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.forgotPassword": "Forgot password?",
    "auth.noAccount": "Don't have an account?",
    "auth.rememberMe": "Remember me",
    "auth.loginButton": "Log in",
    "auth.loginProcessing": "Logging in...",

    // Registration form
    "register.title": "Create an Account",
    "register.personalInfo": "Personal Information",
    "register.security": "Security",
    "register.companyInfo": "Company Information",
    "register.firstName": "First Name",
    "register.lastName": "Last Name",
    "register.phone": "Phone Number",
    "register.companyName": "Company Name",
    "register.industry": "Industry",
    "register.companySize": "Company Size",
    "register.jobTitle": "Job Title",
    "register.selectPlans": "Select your plans",
    "register.password": "Password",
    "register.confirmPassword": "Confirm Password",
    "register.passwordStrength": "Password Strength:",
    "register.next": "Next",
    "register.previous": "Previous",
    "register.createAccount": "Create Account",
    "register.creatingAccount": "Creating Account...",
    "register.success": "Registration Successful!",
    "register.successMessage": "The account has been successfully created and added to the client list.",
    "register.addAnother": "Add another client",
    "register.viewClients": "View client list",

    // Password requirements
    "password.minLength": "At least 8 characters",
    "password.uppercase": "At least one uppercase letter",
    "password.lowercase": "At least one lowercase letter",
    "password.number": "At least one number",
    "password.special": "At least one special character",

    // User management
    "users.title": "Client List",
    "users.management": "User Management",
    "users.search": "Search users",
    "users.sortBy": "Sort by",
    "users.refreshData": "Refresh data",
    "users.name": "Name",
    "users.email": "Email",
    "users.company": "Company",
    "users.plans": "Plans",
    "users.actions": "Actions",
    "users.noUsers": "No users found",
    "users.editUser": "Edit User",
    "users.userDetails": "User Details",
    "users.cancel": "Cancel",
    "users.save": "Save",
    "users.close": "Close",
    "users.edit": "Edit",

    // Plans
    "plans.title": "Plans and Subscriptions",
    "plans.addPlan": "Add Plan",
    "plans.editPlan": "Edit Plan",
    "plans.planName": "Plan Name",
    "plans.description": "Description",
    "plans.monthlyPrice": "Monthly Price (€)",
    "plans.features": "Features",
    "plans.featuresDescription": "Enter each feature on a new line.",
    "plans.modify": "Modify",
    "plans.delete": "Delete",
    "plans.adding": "Adding...",
    "plans.modifying": "Modifying...",

    // Tabs
    "tabs.overview": "Overview",
    "tabs.activity": "Recent Activity",
    "tabs.company": "Company",
    "tabs.subscription": "Subscription",
    "tabs.personal": "Personal Information",
    "tabs.professional": "Professional Information",

    // Dashboard
    "dashboard.welcomeTitle": "Welcome to your Webinova Dashboard",
    "dashboard.welcomeDescription":
      "Manage your users and view real-time statistics. All the information you need at a glance.",
    "dashboard.totalUsers": "Total Users",
    "dashboard.newUsers": "New Users",
    "dashboard.activeUsers": "Active Users",
    "dashboard.inactiveUsers": "Inactive Users",
    "dashboard.sinceLastMonth": "since last month",
    "dashboard.userEvolution": "User Evolution",
    "dashboard.recentActivity": "Recent Activity",

    // Footer
    "footer.rights": "All rights reserved.",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Terms of Use",
    "footer.contact": "Contact",
    "footer.followUs": "Follow Us",

    // Language
    "language.select": "Language",
    "language.en": "English",
    "language.fr": "French",
  },
  fr: {
    // Common
    "app.name": "Webinova",
    "app.description": "Votre solution complète pour la gestion de webinaires et d'événements en ligne",

    // Navigation
    "nav.home": "Accueil",
    "nav.clients": "Liste des clients",
    "nav.plans": "Plans",
    "nav.addClient": "Ajouter Client",
    "nav.logout": "Déconnexion",

    // Auth
    "auth.login": "Connexion",
    "auth.signup": "Inscription",
    "auth.email": "Email",
    "auth.password": "Mot de passe",
    "auth.forgotPassword": "Mot de passe oublié ?",
    "auth.noAccount": "Vous n'avez pas de compte ?",
    "auth.rememberMe": "Se souvenir de moi",
    "auth.loginButton": "Se connecter",
    "auth.loginProcessing": "Connexion en cours...",

    // Registration form
    "register.title": "Créer un Compte",
    "register.personalInfo": "Informations Personnelles",
    "register.security": "Sécurité",
    "register.companyInfo": "Informations de l'Entreprise",
    "register.firstName": "Prénom",
    "register.lastName": "Nom",
    "register.phone": "Numéro de téléphone",
    "register.companyName": "Nom de l'entreprise",
    "register.industry": "Secteur d'activité",
    "register.companySize": "Taille de l'entreprise",
    "register.jobTitle": "Poste",
    "register.selectPlans": "Sélectionnez vos plans",
    "register.password": "Mot de passe",
    "register.confirmPassword": "Confirmer le mot de passe",
    "register.passwordStrength": "Force du mot de passe :",
    "register.next": "Suivant",
    "register.previous": "Précédent",
    "register.createAccount": "Créer le Compte",
    "register.creatingAccount": "Création du Compte...",
    "register.success": "Inscription Réussie !",
    "register.successMessage": "Le compte a été créé avec succès et ajouté à la liste des clients.",
    "register.addAnother": "Ajouter un autre client",
    "register.viewClients": "Voir la liste des clients",

    // Password requirements
    "password.minLength": "Au moins 8 caractères",
    "password.uppercase": "Au moins une lettre majuscule",
    "password.lowercase": "Au moins une lettre minuscule",
    "password.number": "Au moins un chiffre",
    "password.special": "Au moins un caractère spécial",

    // User management
    "users.title": "Liste des Clients",
    "users.management": "Gestion des Utilisateurs",
    "users.search": "Rechercher des utilisateurs",
    "users.sortBy": "Trier par",
    "users.refreshData": "Actualiser les données",
    "users.name": "Nom",
    "users.email": "Email",
    "users.company": "Entreprise",
    "users.plans": "Plans",
    "users.actions": "Actions",
    "users.noUsers": "Aucun utilisateur trouvé",
    "users.editUser": "Modifier l'Utilisateur",
    "users.userDetails": "Détails de l'Utilisateur",
    "users.cancel": "Annuler",
    "users.save": "Sauvegarder",
    "users.close": "Fermer",
    "users.edit": "Modifier",

    // Plans
    "plans.title": "Plans et Abonnements",
    "plans.addPlan": "Ajouter un plan",
    "plans.editPlan": "Modifier le plan",
    "plans.planName": "Nom du plan",
    "plans.description": "Description",
    "plans.monthlyPrice": "Prix mensuel (€)",
    "plans.features": "Fonctionnalités",
    "plans.featuresDescription": "Entrez chaque fonctionnalité sur une nouvelle ligne.",
    "plans.modify": "Modifier",
    "plans.delete": "Supprimer",
    "plans.adding": "Ajout en cours...",
    "plans.modifying": "Modification en cours...",

    // Tabs
    "tabs.overview": "Vue d'ensemble",
    "tabs.activity": "Activité récente",
    "tabs.company": "Entreprise",
    "tabs.subscription": "Abonnement",
    "tabs.personal": "Informations Personnelles",
    "tabs.professional": "Informations Professionnelles",

    // Dashboard
    "dashboard.welcomeTitle": "Bienvenue sur votre Tableau de Bord Webinova",
    "dashboard.welcomeDescription":
      "Gérez vos utilisateurs et consultez les statistiques en temps réel. Toutes les informations dont vous avez besoin en un coup d'œil.",
    "dashboard.totalUsers": "Utilisateurs Totaux",
    "dashboard.newUsers": "Nouveaux Utilisateurs",
    "dashboard.activeUsers": "Utilisateurs Actifs",
    "dashboard.inactiveUsers": "Utilisateurs Inactifs",
    "dashboard.sinceLastMonth": "depuis le mois dernier",
    "dashboard.userEvolution": "Évolution des Utilisateurs",
    "dashboard.recentActivity": "Activité Récente",

    // Footer
    "footer.rights": "Tous droits réservés.",
    "footer.privacy": "Politique de confidentialité",
    "footer.terms": "Conditions d'utilisation",
    "footer.contact": "Contact",
    "footer.followUs": "Suivez-nous",

    // Language
    "language.select": "Langue",
    "language.en": "Anglais",
    "language.fr": "Français",
  },
}

