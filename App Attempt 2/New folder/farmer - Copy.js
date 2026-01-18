const express = require('express');
const router = express.Router();
const { run, get, all } = require('./db');

// POST /api/farmer/register
router.post('/register', (req, res) => {
  try {
    const {
      name, aadhaar, mobile, email, address, district, landSize,
      farmerType, crops, landOwnership, bankAccount, hasIrrigation, hasElectricity
    } = req.body;

    if (!name || !aadhaar || !mobile || !district || !landSize || !farmerType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    (async () => {
      try {
        const existing = await get('SELECT * FROM farmers WHERE aadhaar = ?', [aadhaar]);
        if (existing) {
          try { if (existing.crops) existing.crops = JSON.parse(existing.crops); } catch (e) { existing.crops = []; }
          return res.status(200).json({ success: true, message: 'Farmer already registered', data: existing });
        }

        const farmerProfile = {
          id: `TN-FARMER-${Date.now()}`,
          name, aadhaar, mobile, email, address, district,
          landSize: parseFloat(landSize), farmerType,
          crops: Array.isArray(crops) ? crops : (crops ? [crops] : []),
          landOwnership: landOwnership || 'Owned', bankAccount,
          hasIrrigation: hasIrrigation ? 1 : 0, hasElectricity: hasElectricity ? 1 : 0,
          registeredAt: new Date().toISOString(), updatedAt: new Date().toISOString()
        };

        await run(
          `INSERT INTO farmers(aadhaar,id,name,mobile,email,address,district,landSize,farmerType,crops,landOwnership,bankAccount,hasIrrigation,hasElectricity,registeredAt,updatedAt)
           VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          [aadhaar,farmerProfile.id,farmerProfile.name,farmerProfile.mobile,farmerProfile.email,farmerProfile.address,farmerProfile.district,farmerProfile.landSize,farmerProfile.farmerType,JSON.stringify(farmerProfile.crops),farmerProfile.landOwnership,farmerProfile.bankAccount,farmerProfile.hasIrrigation,farmerProfile.hasElectricity,farmerProfile.registeredAt,farmerProfile.updatedAt]
        );

        const stored = await get('SELECT * FROM farmers WHERE aadhaar = ?', [aadhaar]);
        try { if (stored && stored.crops) stored.crops = JSON.parse(stored.crops); } catch (e) { stored.crops = []; }
        return res.status(201).json({ success: true, message: 'Farmer registered successfully', data: stored });
      } catch (error) {
        console.error('Registration error:', error);
        return res.status(500).json({ error: 'Failed to register farmer', message: error.message });
      }
    })();

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register farmer', message: error.message });
  }
});

// GET /api/farmer/:aadhaar
router.get('/:aadhaar', (req, res) => {
  (async () => {
    try {
      const { aadhaar } = req.params;
      const farmer = await get('SELECT * FROM farmers WHERE aadhaar = ?', [aadhaar]);
      if (!farmer) return res.status(404).json({ error: 'Farmer not found' });
      try { if (farmer.crops) farmer.crops = JSON.parse(farmer.crops); } catch (e) { farmer.crops = []; }
      return res.json({ success: true, data: farmer });
    } catch (error) {
      console.error('Fetch farmer error:', error);
      return res.status(500).json({ error: 'Failed to fetch farmer profile', message: error.message });
    }
  })();
});

// PUT /api/farmer/:aadhaar
router.put('/:aadhaar', (req, res) => {
  (async () => {
    try {
      const { aadhaar } = req.params;
      const updates = req.body;
      const farmer = await get('SELECT * FROM farmers WHERE aadhaar = ?', [aadhaar]);
      if (!farmer) return res.status(404).json({ error: 'Farmer not found' });

      const allowedUpdates = ['mobile','email','address','landSize','crops','hasIrrigation','hasElectricity','bankAccount','landOwnership'];
      const sets = [];
      const params = [];
      allowedUpdates.forEach(field => {
        if (updates[field] !== undefined) {
          if (field === 'crops') { sets.push('crops = ?'); params.push(JSON.stringify(updates[field])); }
          else if (field === 'hasIrrigation' || field === 'hasElectricity') { sets.push(`${field} = ?`); params.push(updates[field] ? 1 : 0); }
          else { sets.push(`${field} = ?`); params.push(updates[field]); }
        }
      });
      if (sets.length === 0) return res.json({ success: true, message: 'No changes', data: farmer });

      sets.push('updatedAt = ?'); params.push(new Date().toISOString()); params.push(aadhaar);
      const sql = `UPDATE farmers SET ${sets.join(', ')} WHERE aadhaar = ?`;
      await run(sql, params);
      const updated = await get('SELECT * FROM farmers WHERE aadhaar = ?', [aadhaar]);
      try { if (updated.crops) updated.crops = JSON.parse(updated.crops); } catch (e) { updated.crops = []; }
      return res.json({ success: true, message: 'Farmer profile updated successfully', data: updated });
    } catch (error) {
      console.error('Update farmer error:', error);
      return res.status(500).json({ error: 'Failed to update farmer profile', message: error.message });
    }
  })();
});

// GET /api/farmer/district/:district
router.get('/district/:district', (req, res) => {
  (async () => {
    try {
      const { district } = req.params;
      const rows = await all('SELECT * FROM farmers WHERE district = ?', [district]);
      rows.forEach(r => { try { if (r.crops) r.crops = JSON.parse(r.crops); } catch (e) { r.crops = []; } });
      return res.json({ success: true, district, count: rows.length, data: rows });
    } catch (error) {
      console.error('Fetch district farmers error:', error);
      return res.status(500).json({ error: 'Failed to fetch farmers', message: error.message });
    }
  })();
});

// GET /api/farmer/stats/overview
router.get('/stats/overview', (req, res) => {
  (async () => {
    try {
      const rows = await all('SELECT * FROM farmers');
      rows.forEach(r => { try { if (r.crops) r.crops = JSON.parse(r.crops); } catch (e) { r.crops = []; } });
      const stats = {
        totalFarmers: rows.length,
        byType: {
          Small: rows.filter(f => f.farmerType === 'Small').length,
          Marginal: rows.filter(f => f.farmerType === 'Marginal').length,
          Large: rows.filter(f => f.farmerType === 'Large').length
        },
        totalLandArea: rows.reduce((sum, f) => sum + (f.landSize || 0), 0),
        withIrrigation: rows.filter(f => f.hasIrrigation).length,
        withElectricity: rows.filter(f => f.hasElectricity).length,
        byDistrict: {}
      };
      rows.forEach(f => { stats.byDistrict[f.district] = (stats.byDistrict[f.district] || 0) + 1; });
      return res.json({ success: true, data: stats });
    } catch (error) {
      console.error('Stats error:', error);
      return res.status(500).json({ error: 'Failed to fetch statistics', message: error.message });
    }
  })();
});

module.exports = router;
