const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/auth.middleware')
const accountController = require('../controllers/account.controller')

router.use(authMiddleware)

router.get('/', accountController.getAll)
router.post('/', accountController.create)
router.put('/:id', accountController.update)
router.delete('/:id', accountController.remove)

module.exports = router
