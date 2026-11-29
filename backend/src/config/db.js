require('dotenv').config();
const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');

let sequelize;

const createSequelizeInstance = () => {
  const isExplicitSqlite = process.env.DB_DIALECT === 'sqlite';

  if (!isExplicitSqlite) {
    if (process.env.MYSQL_URI || process.env.DATABASE_URL) {
      return new Sequelize(process.env.MYSQL_URI || process.env.DATABASE_URL, {
        dialect: 'mysql',
        logging: process.env.NODE_ENV === 'development' ? false : false,
        pool: {
          max: 10,
          min: 0,
          acquire: 30000,
          idle: 10000,
        },
      });
    }

    return new Sequelize(
      process.env.DB_NAME || 'gameportal_db',
      process.env.DB_USER || 'root',
      process.env.DB_PASS || process.env.DB_PASSWORD || '',
      {
        host: process.env.DB_HOST || '127.0.0.1',
        port: parseInt(process.env.DB_PORT, 10) || 3306,
        dialect: 'mysql',
        logging: false,
        pool: {
          max: 10,
          min: 0,
          acquire: 30000,
          idle: 10000,
        },
      }
    );
  }

  // SQLite mode untuk development offline cepat
  const dbDir = path.join(__dirname, '../../data');
  if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
  return new Sequelize({
    dialect: 'sqlite',
    storage: path.join(dbDir, 'gameportal.sqlite'),
    logging: false,
  });
};

sequelize = createSequelizeInstance();

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    const dialect = sequelize.getDialect();
    console.log(`[DATABASE] Berhasil terhubung ke database ${dialect.toUpperCase()}`);

    // Import models & relationships
    require('../models');

    if (dialect === 'sqlite') {
      await sequelize.sync();
      try {
        await sequelize.query('ALTER TABLE consoles ADD COLUMN logoUrl VARCHAR(255);');
      } catch (e) {}
    } else {
      await sequelize.sync({ alter: true });
    }
    console.log('[DATABASE] Skema tabel database gameportal berhasil disinkronkan.');
  } catch (error) {
    console.warn(`\n⚠️  [DB NOTICE] Gagal koneksi MySQL (${error.message}).`);

    // Fallback otomatis ke SQLite lokal jika MySQL belum aktif di mesin lokal
    if (process.env.NODE_ENV !== 'production' && sequelize.getDialect() !== 'sqlite') {
      console.log('🔄 Mengalihkan otomatis ke SQLite lokal (data/gameportal.sqlite)...');
      const dbDir = path.join(__dirname, '../../data');
      if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

      sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: path.join(dbDir, 'gameportal.sqlite'),
        logging: false,
      });

      const models = require('../models');
      for (const modelKey of Object.keys(models)) {
        if (models[modelKey]?.init && models[modelKey]?.rawAttributes) {
          models[modelKey].init(models[modelKey].rawAttributes, { ...models[modelKey].options, sequelize });
        }
      }
      if (models.associateAll) {
        models.associateAll();
      }

      await sequelize.sync();
      console.log('✅ [SQLITE FALLBACK] Berhasil menggunakan database lokal.');
    } else {
      throw error;
    }
  }
};

module.exports = {
  getSequelize: () => sequelize,
  connectDB,
};

