const express = require('express');
const router = express.Router();
const prayerController = require('../controllers/prayerController');

router.get('/', prayerController.getPrayerTimes);

module.exports = router;

