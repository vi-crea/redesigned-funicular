const User = require('../models/User');
const Log = require('../models/Log');

class UserController {
  static list(req, res) {
    try {
      const users = User.getAll();
      return res.json({ success: true, count: users.length, users });
    } catch (err) {
      console.error('Erreur listUsers:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  static create(req, res) {
    try {
      const { username, email, password, name, role, department } = req.body;
      const currentUser = req.session.user;

      if (!username || !email || !password || !name) {
        return res.status(400).json({ success: false, error: 'Identifiant, e-mail, mot de passe et nom sont obligatoires' });
      }

      if (User.findByUsername(username)) {
        return res.status(400).json({ success: false, error: 'Cet identifiant est déjà utilisé' });
      }

      if (User.findByEmail(email)) {
        return res.status(400).json({ success: false, error: 'Cette adresse e-mail est déjà utilisée' });
      }

      const newUser = User.create({
        username,
        email,
        password,
        name,
        role: role || 'user',
        department: department || 'Général'
      });

      Log.record(
        currentUser.id,
        'USER_CREATE',
        'USER',
        newUser.id,
        `Nouvel utilisateur ${newUser.name} (${newUser.username}, rôle: ${newUser.role}) créé par ${currentUser.name}`
      );

      return res.status(201).json({ success: true, user: newUser });
    } catch (err) {
      console.error('Erreur createUser:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  static update(req, res) {
    try {
      const userId = Number(req.params.id);
      const { name, role, department, active } = req.body;
      const currentUser = req.session.user;

      const user = User.findById(userId);
      if (!user) {
        return res.status(404).json({ success: false, error: 'Utilisateur introuvable' });
      }

      const updated = User.update(userId, { name, role, department, active });

      Log.record(
        currentUser.id,
        'USER_UPDATE',
        'USER',
        userId,
        `Profil de ${user.name} modifié par ${currentUser.name}`
      );

      return res.json({ success: true, user: updated });
    } catch (err) {
      console.error('Erreur updateUser:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }
}

module.exports = UserController;
