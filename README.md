# 🎮 BE FAST — Jeu d'Action-Survie Inversé

> **« Tu ne contrôles pas le personnage. Tu contrôles son monde. »** 

---

## 🌐 Liens Directs (En ligne via GitHub Pages)

* 🎨 **Page de présentation & Portfolio** : [https://vi-crea.github.io/redesigned-funicular/](https://vi-crea.github.io/redesigned-funicular/)
* 🕹️ **Jouer au prototype complet** : [https://vi-crea.github.io/redesigned-funicular/portfolio/game.html](https://vi-crea.github.io/redesigned-funicular/portfolio/game.html)

---

## 💡 Le Concept

Dans la majorité des jeux vidéo, le joueur contrôle directement un personnage.  
**BE FAST inverse cette logique** :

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

## 🎯 Évolution prévue

Le prototype actuel sert de POC 3D jouable immédiatement dans le navigateur sans installation.
La prochaine étape est d'ajouter :
- Plusieurs biomes et régions explorables
- Plus d'armes, d'armures et d'ateliers de fabrication
- Quêtes à choix multiples avec conséquences
- Amélioration et évolution des animaux apprivoisés
- Construction plus avancée de la maison

## Remplacement des assets 3D

- Personnages procéduraux : `portfolio/js/character.js`
  - `createModularCharacter()` génère le rig modulaire.
  - `equipWeapon()` attache les armes aux mains.
- Monde procédural : `portfolio/js/world.js`
  - `createTerrain()` génère la hauteur, le chemin, l’eau et l’herbe.
  - `addProceduralTrees()` génère la végétation.
- Pour importer des modèles plus tard, remplacer ces fonctions par un chargeur `GLTFLoader`, conserver les pivots `weaponRoot`, `armPivotL`, `armPivotR`, `legPivotL`, `legPivotR`, puis utiliser les animations du fichier `.glb`.

## Textures, thèmes et interaction

- Textures procédurales PBR stylisées : `portfolio/js/textureManager.js`
- Thèmes saisonniers automatiques ou manuels : `portfolio/js/themeManager.js`
- Picking/raycast et surbrillance 3D : `portfolio/js/pickingSystem.js`
- Les textures externes peuvent être enregistrées via `setTextureOverride(name, url)`.
