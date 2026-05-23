const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/auth.middleware')
const summaryController = require('../controllers/summary.controller')

router.use(authMiddleware)

router.get('/monthly', summaryController.monthly)

module.exports = router
