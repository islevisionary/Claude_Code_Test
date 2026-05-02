const express = require('express');
const stats = require('./stats');
const router = express.Router();
router.get('/stats', stats);
module.exports = router;
