# 💻 TechTrack - Solution HelpDesk & Gestion de Parc Informatique

[![BTS SIO SLAM](https://img.shields.io/badge/BTS%20SIO-SLAM%202026-blue.svg)](https://www.enseignementsup-recherche.gouv.fr)
[![Node.js](https://img.shields.io/badge/Node.js-26%20LTS-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey.svg)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/Database-SQLite%203-blue.svg)](https://www.sqlite.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **Application métier (Fullstack Web MVC)** conçue pour la gestion des demandes d'assistance informatique (HelpDesk IT), le suivi du cycle de vie du parc matériel (Assets) et l'analyse de performance (SLA & Métriques).  
> **Projet portfolio présenté pour l'admission en alternance BTS SIO (Option SLAM - Solutions Logicielles et Applications Métiers).**

---

## 🎯 Contexte Métier & Objectifs du Projet

Au sein des entreprises et des DSI (Directions des Systèmes d'Information), la gestion réactive du support utilisateur et la traçabilité des équipements informatiques représentent un enjeu stratégique majeur.

**TechTrack** répond à ces besoins en fournissant :
1. **Un portail d'assistance HelpDesk centralisé** : déclaration simplifiée d'incidents, priorisation des urgences, assignation aux techniciens et historique des échanges.
2. **Une gestion d'inventaire du parc matériel (IT Asset Management)** : traçabilité complète des postes de travail, serveurs, imprimantes et équipements réseau avec lien direct vers les pannes passées.
3. **Un tableau de bord analytique en temps réel** : visualisation des indicateurs clés (SLA, taux de résolution, typologie des pannes).
4. **Une traçabilité de sécurité (Audit Trail)** : journalisation horodatée de l'ensemble des actions pour la conformité et la sécurité.

---

## 📋 Alignement Référentiel BTS SIO SLAM

Ce projet couvre les compétences clés des 3 blocs d'enseignement professionnel :

| Bloc de compétences | Intitulé officiel | Mise en œuvre concrète dans TechTrack |
| :--- | :--- | :--- |
| **Bloc 1** | *Support et mise à disposition de services informatiques* | Traitement des incidents, gestion des tickets N1/N2, inventaire du patrimoine matériel, export CSV des données pour reporting. |
| **Bloc 2** | *Conception et développement d'applications* | Architecture logicielle en couches (MVC), modélisation relationnelle (MCD/MLD), API RESTful modulaire, persistance SQLite avec requêtes préparées. |
| **Bloc 3** | *Cybersécurité des services informatiques* | Contrôle d'accès basé sur les rôles (RBAC : Admin / Tech / User), hachage sécurisé des mots de passe (Bcrypt), prévention des injections SQL, journal d'audit. |

---

## 🏗️ Architecture Logicielle & Modélisation

### 1. Architecture MVC (Model-View-Controller)
L'application adopte une séparation stricte des responsabilités pour garantir maintenabilité, lisibilité et évolutivité :

```mermaid
graph TD
    Client["Client Web (Navigateur / UI Responsive)"]
    Router["Express Router (src/routes/)"]
    Middleware["Middlewares (Auth RBAC, Error Handler)"]
    Controller["Contrôleurs Métier (src/controllers/)"]
    Model["Modèles de Données (src/models/)"]
    DB[("Base de Données SQLite (src/database/)")]

    Client -->|Requêtes HTTP / REST API| Router
    Router -->|Vérification Session & Rôle| Middleware
    Middleware -->|Requête Validée| Controller
    Controller -->|Appels Méthodes CRUD| Model
    Model -->|Requêtes Paramétrées SQL| DB
    DB -->|Résultats SQL| Model
    Model -->|Objets Métier| Controller
    Controller -->|JSON / Réponses HTTP| Client
```

### 2. Modèle Conceptuel et Logique de Données (MCD / MLD)

```mermaid
erDiagram
    USERS ||--o{ TICKETS : "déclare (created_by)"
    USERS ||--o{ TICKETS : "prend en charge (assigned_to)"
    USERS ||--o{ ASSETS : "utilise (assigned_to)"
    USERS ||--o{ TICKET_COMMENTS : "rédige"
    USERS ||--o{ AUDIT_LOGS : "déclenche"
    ASSETS ||--o{ TICKETS : "est concerné par"
    TICKETS ||--o{ TICKET_COMMENTS : "possède"

    USERS {
        int id PK
        string username UK
        string email UK
        string password
        string name
        string role "admin | tech | user"
        string department
        boolean active
        datetime created_at
    }

    ASSETS {
        int id PK
        string asset_tag UK
        string name
        string category "PC_PORTABLE, SERVEUR, etc."
        string serial_number
        string ip_address
        string location
        string status "DISPONIBLE, ATTRIBUE, MAINTENANCE, REFORME"
        int assigned_to FK
        text notes
    }

    TICKETS {
        int id PK
        string ticket_number UK
        string title
        text description
        string category "MATERIEL, LOGICIEL, RESEAU, ACCES, AUTRE"
        string priority "BASSE, MOYENNE, HAUTE, CRITIQUE"
        string status "NOUVEAU, EN_COURS, EN_ATTENTE, RESOLU, CLOTURE"
        int created_by FK
        int assigned_to FK
        int asset_id FK
        text resolution_notes
        datetime resolved_at
        datetime created_at
    }

    TICKET_COMMENTS {
        int id PK
        int ticket_id FK
        int user_id FK
        text content
        boolean is_internal
        datetime created_at
    }

    AUDIT_LOGS {
        int id PK
        int user_id FK
        string action
        string target_type
        int target_id
        text details
        datetime created_at
    }
```

### 3. Cycle de Vie d'un Ticket (Workflow)

```mermaid
stateDiagram-v2
    [*] --> NOUVEAU : Création par un utilisateur
    NOUVEAU --> EN_COURS : Prise en charge par un technicien
    EN_COURS --> EN_ATTENTE : Attente pièce fournisseur ou retour usager
    EN_ATTENTE --> EN_COURS : Réception pièce / Information reçue
    EN_COURS --> RESOLU : Saisie du compte-rendu de résolution
    RESOLU --> CLOTURE : Confirmation finale et archivage
    CLOTURE --> [*]
```

---

## ⚡ Fonctionnalités Clés

### 🎫 HelpDesk & Gestion des Incidents
* **Déclaration rapide** : saisie intuitive avec rattachement optionnel au matériel concerné.
* **Matrice de Priorité** : classification avec codes couleurs (`Basse`, `Moyenne`, `Haute`, `Critique`).
* **Workflow complet** : suivi des étapes de prise en charge et assignation d'un technicien référant.
* **Fil d'échanges collaboratif** : commentaires publics ou notes internes réservées au support technique.
* **Exportation comptable & décisionnelle** : génération d'un rapport CSV encodé en UTF-8 (compatible Excel).

### 💻 Gestion de Parc Matériel (IT Assets)
* **Inventaire exhaustif** : suivi par code inventaire (Tag), numéro de série, adresse IP, catégorie et état.
* **Traçabilité des pannes par matériel** : un clic sur un ordinateur ou une imprimante affiche l'ensemble des tickets d'incidents passés, facilitant l'évaluation du taux de panne et le renouvellement matériel.

### 📊 Tableau de Bord & Métriques SLA
* **Indicateurs KPI** : volume total, pannes en cours, taux de résolution global.
* **Graphiques interactifs (Chart.js)** : répartition par statut (donut), criticité des incidents (barres), ventilation des équipements.

### 🛡️ Sécurité & Traçabilité
* Authentification par sessions sécurisées (`express-session` avec cookies `httpOnly`).
* Hachage cryptographique des mots de passe avec **Bcrypt (sel à 10 tours)**.
* Protection native contre les injections SQL grâce aux **requêtes préparées** (`node:sqlite`).
* Journal d'audit centralisé enregistrant chaque opération sensible (connexions, modifications de statut, assignations).

---

## 🚀 Démarrage Rapide (En 1 minute)

### Prérequis
* [Node.js](https://nodejs.org/) (version 22+ ou 26+ recommandée)

### Installation et Lancement

1. **Cloner le projet ou ouvrir le dossier :**
   ```bash
   git clone git@github.com:vi-crea/redesigned-funicular.git
   cd redesigned-funicular
   ```

2. **Installer les dépendances :**
   ```bash
   npm install
   ```

3. **Lancer l'application :**
   ```bash
   npm start
   ```

4. **Accéder à l'application dans votre navigateur :**
   👉 Rendez-vous sur : **`http://localhost:3000`**

*(La base SQLite et les données de test sont initialisées automatiquement au premier démarrage !)*

---

## 👥 Comptes de Démonstration (Pour Démo en Entretien)

L'application intègre un **commutateur rapide de profil en 1 clic** (situé dans la barre supérieure) spécialement conçu pour faciliter la présentation en direct devant un recruteur :

| Rôle | Identifiant | Mot de passe | Nom d'utilisateur | Droits d'accès |
| :--- | :--- | :--- | :--- | :--- |
| 👑 **Administrateur** | `admin` | `admin123` | Sophie Laurent (DSI) | Accès complet, gestion des utilisateurs, statistiques, suppression de matériel, audit logs. |
| 🛠️ **Technicien** | `tech` | `tech123` | Marc Dupont (Support N2) | Prise en charge tickets, changement statuts, notes de résolution, notes internes, gestion du parc. |
| 👤 **Utilisateur** | `user` | `user123` | Lucas Moreau (Comptabilité) | Déclaration d'incidents, suivi de ses tickets, commentaires publics. |

---

## 💡 Argumentaire d'Entretien (FAQ Recruteur)

Voici les réponses types aux questions qu'un tuteur d'alternance ou un recruteur technique pose fréquemment :

**Q : Pourquoi avoir choisi Node.js et SQLite plutôt qu'un framework plus lourd ?**
> *« J'ai privilégié une architecture légère, autonome et performante. Grâce au module natif `node:sqlite` de Node.js, l'application ne nécessite aucun serveur de base de données externe lourd à installer pour fonctionner : elle est 100% portable, rapide à déployer et respecte les principes stricts du pattern MVC et des requêtes préparées contre les injections SQL. »*

**Q : Comment avez-vous géré la sécurité et les autorisations ?**
> *« La sécurité repose sur trois piliers : un modèle RBAC (Role-Based Access Control) vérifié par des middlewares Express, le hachage des mots de passe avec Bcrypt, et une journalisation d'audit de toutes les actions clés, garantissant l'intégrité et la traçabilité des données conformément aux bonnes pratiques RGPD et ANSSI. »*

**Q : Quelles évolutions envisagez-vous pour ce projet ?**
> *« En cours de formation BTS SIO SLAM, les évolutions naturelles incluent : l'intégration d'un système de notifications par mail ou webhook Discord/Slack lors de la mise à jour d'un ticket, l'ajout d'une authentification SSO (LDAP / Active Directory) pour coller aux parcs d'entreprise, et la génération de rapports de conformité PDF. »*

---

## 📁 Structure des Fichiers

```text
├── package.json               # Configuration du projet & dépendances
├── server.js                  # Point d'entrée du serveur Express
├── .gitignore                 # Exclusion des fichiers temporaires et modules
├── README.md                  # Documentation technique et fonctionnelle
├── data/
│   └── techtrack.sqlite       # Base de données relationnelle persistante
├── src/
│   ├── config/
│   │   └── config.js          # Paramètres environnementaux et constantes
│   ├── database/
│   │   ├── db.js              # Initialisation du moteur SQLite & wrapper de requêtes
│   │   ├── schema.sql         # Schéma relationnel DDL (tables, contraintes, index)
│   │   └── seed.js            # Script d'injection du jeu d'essai réaliste
│   ├── middlewares/
│   │   ├── auth.js            # Contrôle d'accès par session et rôles (RBAC)
│   │   └── errorHandler.js    # Gestionnaire centralisé des erreurs HTTP (404, 500)
│   ├── models/
│   │   ├── User.js            # Modèle Utilisateur & hachage Bcrypt
│   │   ├── Asset.js           # Modèle Parc Matériel & filtrage dynamique
│   │   ├── Ticket.js          # Modèle Tickets d'incidents & calculs SLA
│   │   ├── Comment.js         # Modèle Commentaires & notes internes
│   │   └── Log.js             # Modèle Traçabilité & journal d'audit
│   ├── controllers/
│   │   ├── authController.js  # Authentification, déconnexion & bascule démo
│   │   ├── ticketController.js# Logique métier tickets & export CSV
│   │   ├── assetController.js # Logique métier parc informatique
│   │   ├── dashboardController.js # Agrégation des métriques analytiques
│   │   └── userController.js  # Administration des comptes utilisateurs
│   └── routes/
│       ├── apiRoutes.js       # Routeur principal de l'API REST
│       ├── authRoutes.js      # Routes d'authentification
│       ├── ticketRoutes.js    # Routes de gestion des tickets
│       ├── assetRoutes.js     # Routes du parc informatique
│       ├── dashboardRoutes.js # Routes des données du tableau de bord
│       └── userRoutes.js      # Routes d'administration utilisateurs
└── public/
    ├── login.html             # Page de connexion avec accès rapide démo
    ├── index.html             # Interface principale du tableau de bord
    ├── css/
    │   └── style.css          # Design system responsive moderne
    └── js/
        ├── app.js             # Gestion dynamique de l'UI et des formulaires
        └── dashboard.js       # Rendu des graphiques d'analytique (Chart.js)
```
