const path = require('node:path');

module.exports = {
  PORT: process.env.PORT || 3000,
  SESSION_SECRET: process.env.SESSION_SECRET || 'bts_sio_slam_techtrack_secret_key_2026',
  DB_DIR: path.join(__dirname, '..', '..', 'data'),
  DB_PATH: path.join(__dirname, '..', '..', 'data', 'techtrack.sqlite'),
  APP_NAME: 'TechTrack',
  APP_SUBTITLE: 'HelpDesk & Parc Informatique'
};
