# 🎮 ENVIRON — Jeu d'Action-Survie Inversé

> **« Tu ne contrôles pas le personnage. Tu contrôles son monde. »**  
> Projet personnel de **Lilaly** — Candidature en alternance **BTS SIO (Option SLAM)** · 2026

---

## 🌐 Liens Directs (En ligne via GitHub Pages)

* 🎨 **Page de présentation & Portfolio** : [https://vi-crea.github.io/redesigned-funicular/](https://vi-crea.github.io/redesigned-funicular/)
* 🕹️ **Jouer au prototype complet** : [https://vi-crea.github.io/redesigned-funicular/portfolio/game.html](https://vi-crea.github.io/redesigned-funicular/portfolio/game.html)

---

## 💡 Le Concept

Dans la majorité des jeux vidéo, le joueur contrôle directement un personnage.  
**ENVIRON inverse cette logique** :

- Le **survivant** est contrôlé par une **intelligence artificielle autonome** : il analyse les dangers, fuit les ennemis et évite les obstacles.
- **Vous** contrôlez **l'environnement** autour de lui : vous placez des murs, des pièges électriques et des ventilateurs pour le guider, dévier les vagues d'ennemis et le maintenir en vie le plus longtemps possible.

---

## 🧰 Mécaniques du Prototype Jouable (`portfolio/game.html`)

| Outil | Touche | Coût | Effet |
| :--- | :---: | :---: | :--- |
| 🧱 **Mur** | `1` | `1⚡` | Bloque les ennemis et dévie les trajectoires (destructible sous les attaques) |
| ⚡ **Piège électrique** | `2` | `2⚡` | Électrocute, ralentit et élimine les ennemis qui le traversent |
| 💨 **Ventilateur** | `3` | `3⚡` | Repousse les ennemis dans un rayon de 70 px |

* **Clic gauche** : Placer l'outil sélectionné  
* **Clic droit** : Supprimer un obstacle (remboursement partiel de 50%)  
* **Échap** : Mettre le jeu en pause

---

## 📁 Contenu du Dépôt

```text
├── index.html             # Redirection automatique vers la page de présentation
├── portfolio/
│   ├── index.html         # Page de présentation portfolio + mini-démo interactive
│   └── game.html          # Version complète jouable du prototype (HTML5 Canvas / JS)
└── README.md              # Documentation du projet
```

---

## 🎯 Objectif à long terme (Unity / C#)

Ce prototype web sert de preuve de concept (POC) jouable immédiatement par les recruteurs sans installation.  
La version complète est pensée pour **Unity 2022 LTS & C#** avec :
- Machine à états (State Machine) pour l'IA du survivant
- Plusieurs biomes (Forêt, Désert, Cité futuriste)
- Système de vagues progressives et sauvegarde des meilleurs scores
