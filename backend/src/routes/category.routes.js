const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/auth.middleware')
const categoryController = require('../controllers/category.controller')

router.use(authMiddleware)

router.get('/', categoryController.getAll)
router.post('/', categoryController.create)
router.put('/:id', categoryController.update)
router.delete('/:id', categoryController.remove)

module.exports = router
