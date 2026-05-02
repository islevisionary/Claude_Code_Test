const express = require('express');
const updateStatus = require('./updateStatus');
const router = express.Router();
router.patch('/:id/status', updateStatus);
module.exports = router;
