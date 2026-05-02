const express = require('express');
const router = express.Router();
const queryOrders = require('./query');

router.get('/', queryOrders);

module.exports = router;
