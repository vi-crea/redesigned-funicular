const User = require('../models/User');
const Log = require('../models/Log');

class AuthController {
  static login(req, res) {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Identifiant et mot de passe requis' });
    }

    const user = User.findByUsername(username);
    if (!user || !user.active) {
      return res.status(401).json({ success: false, error: 'Identifiant ou mot de passe incorrect' });
    }

    const isValid = User.verifyPassword(password, user.password);
    if (!isValid) {
      return res.status(401).json({ success: false, error: 'Identifiant ou mot de passe incorrect' });
    }

    // Créer la session utilisateur (sans le hash du mot de passe)
    req.session.user = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department
    };

    Log.record(user.id, 'USER_LOGIN', 'USER', user.id, `Connexion réussie de ${user.name} (${user.role})`);

    return res.json({ success: true, user: req.session.user });
  }

  /**
   * Commutateur rapide pour les démonstrations en entretien de recrutement
   */
  static demoSwitch(req, res) {
    const { role } = req.params; // 'admin', 'tech', 'user'
    let username = 'user';
    if (role === 'admin') username = 'admin';
    if (role === 'tech') username = 'tech';

    const user = User.findByUsername(username);
    if (!user) {
      return res.status(404).json({ success: false, error: 'Compte de démonstration non trouvé' });
    }

    req.session.user = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department
    };

    Log.record(user.id, 'DEMO_SWITCH', 'USER', user.id, `Basculement rapide de démonstration vers le profil ${user.name} (${user.role})`);

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ success: true, user: req.session.user });
    }
    return res.redirect('/');
  }

  static logout(req, res) {
    if (req.session && req.session.user) {
      Log.record(req.session.user.id, 'USER_LOGOUT', 'USER', req.session.user.id, 'Déconnexion');
    }
    req.session.destroy(() => {
      res.redirect('/login');
    });
  }

  static getCurrentUser(req, res) {
    if (!req.session || !req.session.user) {
      return res.status(401).json({ authenticated: false });
    }
    return res.json({ authenticated: true, user: req.session.user });
  }
}

module.exports = AuthController;
