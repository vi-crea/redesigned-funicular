function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  if (req.xhr || req.headers.accept?.includes('application/json')) {
    return res.status(401).json({ error: 'Authentification requise' });
  }
  return res.redirect('/login');
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.session || !req.session.user) {
      if (req.xhr || req.headers.accept?.includes('application/json')) {
        return res.status(401).json({ error: 'Authentification requise' });
      }
      return res.redirect('/login');
    }

    if (!allowedRoles.includes(req.session.user.role)) {
      if (req.xhr || req.headers.accept?.includes('application/json')) {
        return res.status(403).json({ error: 'Accès refusé : privilèges insuffisants' });
      }
      return res.status(403).send(`
        <!DOCTYPE html>
        <html lang="fr">
        <head>
          <meta charset="UTF-8">
          <title>403 - Accès refusé</title>
          <link rel="stylesheet" href="/css/style.css">
        </head>
        <body class="bg-gray-100 flex items-center justify-center min-h-screen">
          <div class="card p-6 text-center max-w-md mx-auto">
            <h1 class="text-2xl font-bold text-red-600 mb-2">403 - Accès Non Autorisé</h1>
            <p class="text-gray-600 mb-4">Votre rôle (<strong>${req.session.user.role}</strong>) ne dispose pas des droits requis pour accéder à cette ressource.</p>
            <a href="/" class="btn btn-primary">Retour au tableau de bord</a>
          </div>
        </body>
        </html>
      `);
    }

    return next();
  };
}

function setCurrentUser(req, res, next) {
  res.locals.currentUser = req.session ? req.session.user : null;
  next();
}

module.exports = {
  requireAuth,
  requireRole,
  setCurrentUser
};
