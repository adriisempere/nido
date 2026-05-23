const express = require('express')
const path = require('path')
const cors = require('cors')
require('dotenv').config({ path: path.join(__dirname, '../.env') })

const authRoutes = require('./routes/auth.routes')
const categoryRoutes = require('./routes/category.routes')
const accountRoutes = require('./routes/account.routes')
const transactionRoutes = require('./routes/transaction.routes')
const summaryRoutes = require('./routes/summary.routes')

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/accounts', accountRoutes)
app.use('/api/transactions', transactionRoutes)
app.use('/api/summary', summaryRoutes)

app.get('/', (req, res) => {
  res.json({ message: 'Nido API funcionando' })
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: err.message || 'Error en el servidor' })
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`)
})