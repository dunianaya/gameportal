const { DataTypes, Model } = require('sequelize');
const { getSequelize } = require('../config/db');

class Console extends Model {}

const initConsoleModel = (seqInstance = getSequelize()) => {
  Console.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      slug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      shortName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      manufacturer: {
        type: DataTypes.STRING,
        defaultValue: 'Retro',
      },
      generation: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      releaseYear: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      coverImage: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      logoUrl: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      bannerImage: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      themeColor: {
        type: DataTypes.STRING,
        defaultValue: '#00f0ff',
      },
      accentColor: {
        type: DataTypes.STRING,
        defaultValue: '#a855f7',
      },
      defaultIframeUrl: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      sortOrder: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      sequelize: seqInstance,
      modelName: 'Console',
      tableName: 'consoles',
      timestamps: true,
    }
  );
  return Console;
};

module.exports = {
  Console,
  initConsoleModel,
};

