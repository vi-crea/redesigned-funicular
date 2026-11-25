const express = require('express');
const session = require('express-session');
const path = require('node:path');
const config = require('./src/config/config');

// Initialisation de la base SQLite et vérification des tables
require('./src/database/db');

// Si la base est vierge, exécuter le seeder automatiquement
const User = require('./src/models/User');
try {
  const users = User.getAll();
  if (users.length === 0) {
    const { seedDatabase } = require('./src/database/seed');
    seedDatabase();
  }
} catch (e) {
  const { seedDatabase } = require('./src/database/seed');
  seedDatabase();
}

const apiRoutes = require('./src/routes/apiRoutes');
const { requireAuth, setCurrentUser } = require('./src/middlewares/auth');
const { notFoundHandler, globalErrorHandler } = require('./src/middlewares/errorHandler');

const app = express();

// Middlewares d'analyse du corps des requêtes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuration des sessions utilisateur
app.use(session({
  secret: config.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 8, // 8 heures de session active
    httpOnly: true,
    sameSite: 'lax'
  }
}));

// Injection de l'utilisateur courant dans les vues
app.use(setCurrentUser);

// Fichiers statiques (CSS, JS, images)
app.use(express.static(path.join(__dirname, 'public')));

// Routes d'authentification et pages web
app.get('/login', (req, res) => {
  if (req.session && req.session.user) {
    return res.redirect('/');
  }
  return res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Route principale (tableau de bord) protégée par authentification
app.get('/', requireAuth, (req, res) => {
  return res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Montage de l'API REST
app.use('/api', apiRoutes);

// Gestion des erreurs 404 et 500
app.use(notFoundHandler);
app.use(globalErrorHandler);

// Démarrage du serveur web
const server = app.listen(config.PORT, () => {
  console.log('====================================================');
  console.log(`🚀 ${config.APP_NAME} (${config.APP_SUBTITLE})`);
  console.log(`📡 Serveur démarré avec succès sur : http://localhost:${config.PORT}`);
  console.log('----------------------------------------------------');
  console.log('🔑 Comptes de démonstration prêts pour entretien :');
  console.log('   👑 Admin  : admin / admin123  (Sophie Laurent - DSI)');
  console.log('   🛠️ Tech   : tech  / tech123   (Marc Dupont - Support N2)');
  console.log('   👤 User   : user  / user123   (Lucas Moreau - Employé)');
  console.log('====================================================');
});

module.exports = { app, server };
