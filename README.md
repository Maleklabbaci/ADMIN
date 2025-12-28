
# Dari.dz - Annonces Immobilières en Algérie

Il s'agit d'une application web complète d'annonces immobilières pour l'Algérie, construite avec la stack TALL (Tailwind, Alpine.js, Laravel, Livewire) - conceptuellement, bien que cette version utilise principalement des composants Blade avec un minimum de JS.

## Contexte

Cette application permet :
- Aux **utilisateurs publics** de rechercher, visualiser et contacter les vendeurs pour des annonces immobilières.
- Aux **particuliers et agents immobiliers inscrits** de gérer leurs annonces et de suivre les prospects via un CRM simple.
- Aux **administrateurs** de gérer les utilisateurs, les annonces, les localités et d'activer le statut "boosté" pour les annonces.

## Stack Technique

- **Backend :** PHP 8.2+ / Laravel 11
- **Frontend :** Templates Blade avec Tailwind CSS
- **Base de données :** MySQL / MariaDB
- **Authentification :** Laravel Breeze (conceptuellement)

## Installation & Configuration

1.  **Cloner le dépôt (ou copier ces fichiers dans un projet Laravel neuf) :**
    ```bash
    git clone <repository-url>
    cd dari-dz-laravel
    ```

2.  **Installer les dépendances PHP :**
    ```bash
    composer install
    ```

3.  **Installer les dépendances NPM et compiler les assets :**
    ```bash
    npm install
    npm run dev
    ```

4.  **Configurer le fichier d'environnement :**
    - Copiez `.env.example` en `.env`.
    - `cp .env.example .env`
    - Configurez votre connexion à la base de données (`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`).

5.  **Générer la clé d'application :**
    ```bash
    php artisan key:generate
    ```

6.  **Lancer les migrations de la base de données :**
    Ceci créera toutes les tables nécessaires dans votre base de données.
    ```bash
    php artisan migrate
    ```

7.  **Remplir la base de données (Optionnel mais Recommandé) :**
    Ceci peuplera la base de données avec des données d'exemple (utilisateur admin, villes, utilisateurs, annonces).
    ```bash
    php artisan db:seed
    ```
    
    **Utilisateur Admin par défaut :**
    - **Email :** `admin@dari.dz`
    - **Mot de passe :** `password`

8.  **Lier le stockage :**
    Pour rendre les fichiers uploadés publiquement accessibles.
    ```bash
    php artisan storage:link
    ```

9.  **Lancer le serveur de développement :**
    ```bash
    php artisan serve
    ```

L'application sera disponible à l'adresse `http://127.0.0.1:8000`.

## Rôles

- **Visiteur :** Navigue et contacte.
- **Particulier (`individual`) :** Gère ses propres annonces et leads.
- **Agent (`agent`) :** Gère les annonces et leads de l'agence.
- **Admin (`admin`) :** Contrôle total sur la plateforme.
