const { DataTypes, Model } = require('sequelize');
const { getSequelize } = require('../config/db');

class GameLink extends Model {}

const initGameLinkModel = (seqInstance = getSequelize()) => {
  GameLink.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      consoleId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      embedUrl: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      externalUrl: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      coverImage: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      genre: {
        type: DataTypes.STRING,
        defaultValue: 'Action',
      },
      rating: {
        type: DataTypes.FLOAT,
        defaultValue: 4.8,
      },
      isFeatured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      playCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize: seqInstance,
      modelName: 'GameLink',
      tableName: 'game_links',
      timestamps: true,
    }
  );
  return GameLink;
};

module.exports = {
  GameLink,
  initGameLinkModel,
};

