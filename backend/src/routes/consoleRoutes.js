const express = require('express');
const router = express.Router();
const consoleController = require('../controllers/consoleController');
const { requireSuperadmin } = require('../controllers/authController');

// Consoles
router.get('/', consoleController.getAllConsoles);
router.get('/:slug', consoleController.getConsoleBySlug);
router.post('/', requireSuperadmin, consoleController.createConsole);
router.put('/:id', requireSuperadmin, consoleController.updateConsole);
router.delete('/:id', requireSuperadmin, consoleController.deleteConsole);

// Game Links - Hanya Superadmin yang berhak menambah, mengedit, dan menghapus link game
router.post('/links', requireSuperadmin, consoleController.createGameLink);
router.put('/links/:id', requireSuperadmin, consoleController.updateGameLink);
router.delete('/links/:id', requireSuperadmin, consoleController.deleteGameLink);
router.post('/links/:id/play', consoleController.recordPlay);

module.exports = router;

