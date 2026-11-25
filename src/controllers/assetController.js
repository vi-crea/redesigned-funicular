const Asset = require('../models/Asset');
const User = require('../models/User');
const Log = require('../models/Log');

class AssetController {
  static list(req, res) {
    try {
      const { status, category, search } = req.query;
      const assets = Asset.getAll({ status, category, search });
      return res.json({ success: true, count: assets.length, assets });
    } catch (err) {
      console.error('Erreur listAssets:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  static getDetail(req, res) {
    try {
      const assetId = Number(req.params.id);
      const asset = Asset.getById(assetId);

      if (!asset) {
        return res.status(404).json({ success: false, error: 'Matériel introuvable' });
      }

      const linkedTickets = Asset.getLinkedTickets(assetId);
      const allUsers = User.getAll();

      return res.json({
        success: true,
        asset,
        linkedTickets,
        allUsers
      });
    } catch (err) {
      console.error('Erreur getAssetDetail:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  static create(req, res) {
    try {
      const { asset_tag, name, category, serial_number, ip_address, location, purchase_date, warranty_end, status, assigned_to, notes } = req.body;
      const currentUser = req.session.user;

      if (!asset_tag || !name || !category) {
        return res.status(400).json({ success: false, error: 'Code inventaire, nom et catégorie sont obligatoires' });
      }

      const existing = Asset.getByTag(asset_tag.trim().toUpperCase());
      if (existing) {
        return res.status(400).json({ success: false, error: 'Ce code inventaire existe déjà' });
      }

      const newAsset = Asset.create({
        asset_tag,
        name,
        category,
        serial_number,
        ip_address,
        location,
        purchase_date,
        warranty_end,
        status: status || 'DISPONIBLE',
        assigned_to,
        notes
      });

      Log.record(
        currentUser.id,
        'ASSET_CREATE',
        'ASSET',
        newAsset.id,
        `Matériel ${newAsset.asset_tag} (${newAsset.name}) ajouté par ${currentUser.name}`
      );

      return res.status(201).json({ success: true, asset: newAsset });
    } catch (err) {
      console.error('Erreur createAsset:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  static update(req, res) {
    try {
      const assetId = Number(req.params.id);
      const { name, category, serial_number, ip_address, location, purchase_date, warranty_end, status, assigned_to, notes } = req.body;
      const currentUser = req.session.user;

      const asset = Asset.getById(assetId);
      if (!asset) {
        return res.status(404).json({ success: false, error: 'Matériel introuvable' });
      }

      const updated = Asset.update(assetId, {
        name,
        category,
        serial_number,
        ip_address,
        location,
        purchase_date,
        warranty_end,
        status,
        assigned_to,
        notes
      });

      Log.record(
        currentUser.id,
        'ASSET_UPDATE',
        'ASSET',
        assetId,
        `Matériel ${asset.asset_tag} mis à jour par ${currentUser.name}`
      );

      return res.json({ success: true, asset: updated });
    } catch (err) {
      console.error('Erreur updateAsset:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  static delete(req, res) {
    try {
      const assetId = Number(req.params.id);
      const currentUser = req.session.user;

      const asset = Asset.getById(assetId);
      if (!asset) {
        return res.status(404).json({ success: false, error: 'Matériel introuvable' });
      }

      Asset.delete(assetId);

      Log.record(
        currentUser.id,
        'ASSET_DELETE',
        'ASSET',
        assetId,
        `Matériel ${asset.asset_tag} (${asset.name}) supprimé par ${currentUser.name}`
      );

      return res.json({ success: true, message: 'Matériel supprimé avec succès' });
    } catch (err) {
      console.error('Erreur deleteAsset:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }
}

module.exports = AssetController;
