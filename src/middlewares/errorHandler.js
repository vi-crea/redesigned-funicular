function notFoundHandler(req, res) {
  if (req.xhr || req.headers.accept?.includes('application/json')) {
    return res.status(404).json({ error: 'Ressource introuvable' });
  }
  res.status(404).send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <title>404 - Page non trouvée</title>
      <link rel="stylesheet" href="/css/style.css">
    </head>
    <body class="bg-gray-100 flex items-center justify-center min-h-screen">
      <div class="card p-6 text-center max-w-md mx-auto">
        <h1 class="text-4xl font-extrabold text-blue-600 mb-2">404</h1>
        <h2 class="text-xl font-bold text-gray-800 mb-2">Page non trouvée</h2>
        <p class="text-gray-600 mb-4">L'élément ou l'adresse demandée n'existe pas ou a été déplacé.</p>
        <a href="/" class="btn btn-primary">Retour au tableau de bord</a>
      </div>
    </body>
    </html>
  `);
}

function globalErrorHandler(err, req, res, next) {
  console.error('Erreur Serveur:', err);
  if (req.xhr || req.headers.accept?.includes('application/json')) {
    return res.status(500).json({ error: 'Erreur interne du serveur', message: err.message });
  }
  res.status(500).send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <title>500 - Erreur Serveur</title>
      <link rel="stylesheet" href="/css/style.css">
    </head>
    <body class="bg-gray-100 flex items-center justify-center min-h-screen">
      <div class="card p-6 text-center max-w-lg mx-auto">
        <h1 class="text-3xl font-extrabold text-red-600 mb-2">500 - Erreur Interne</h1>
        <p class="text-gray-600 mb-4">Une erreur inattendue est survenue lors du traitement de la requête.</p>
        <pre class="bg-gray-200 p-3 rounded text-left text-xs mb-4 overflow-auto">${err.message}</pre>
        <a href="/" class="btn btn-primary">Retour à l'accueil</a>
      </div>
    </body>
    </html>
  `);
}

module.exports = {
  notFoundHandler,
  globalErrorHandler
};
