const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, 'data');
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) { /* ignore */ }

const DB_PATH = path.join(DATA_DIR, 'tn_agri.db');
const db = new sqlite3.Database(DB_PATH);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

// Initialize tables
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT,
      email TEXT,
      mobile TEXT,
      password TEXT,
      userType TEXT,
      aadhaar TEXT,
      district TEXT,
      landSize REAL,
      farmerType TEXT,
      businessName TEXT,
      gstNumber TEXT,
      businessAddress TEXT,
      address TEXT,
      createdAt TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS farmers (
      aadhaar TEXT PRIMARY KEY,
      id TEXT,
      name TEXT,
      aadhaar_orig TEXT,
      mobile TEXT,
      email TEXT,
      address TEXT,
      district TEXT,
      landSize REAL,
      farmerType TEXT,
      crops TEXT,
      landOwnership TEXT,
      bankAccount TEXT,
      hasIrrigation INTEGER,
      hasElectricity INTEGER,
      registeredAt TEXT,
      updatedAt TEXT
    )
  `);
});

module.exports = { db, run, get, all };
