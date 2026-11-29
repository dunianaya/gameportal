const { getSequelize } = require('../config/db');
const { Console, initConsoleModel } = require('./Console');
const { GameLink, initGameLinkModel } = require('./GameLink');

const seq = getSequelize();
initConsoleModel(seq);
initGameLinkModel(seq);

const associateAll = () => {
  if (!Console.associations.gameLinks) {
    Console.hasMany(GameLink, {
      foreignKey: 'consoleId',
      as: 'gameLinks',
      onDelete: 'CASCADE',
    });
  }

  if (!GameLink.associations.console) {
    GameLink.belongsTo(Console, {
      foreignKey: 'consoleId',
      as: 'console',
    });
  }
};

associateAll();

module.exports = {
  Console,
  GameLink,
  associateAll,
};
