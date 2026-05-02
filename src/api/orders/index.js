const express = require('express');
const cancel = require('./cancel');
const router = express.Router();
router.delete('/:id', cancel);
module.exports = router;
