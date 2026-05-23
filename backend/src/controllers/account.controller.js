const pool = require('../db')

const getAll = async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM accounts WHERE user_id = $1 ORDER BY name',
    [req.user.id]
  )
  res.json(rows)
}

const create = async (req, res) => {
  const { name, type, balance } = req.body

  const { rows } = await pool.query(
    `INSERT INTO accounts (user_id, name, type, balance)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [req.user.id, name, type, balance ?? 0]
  )

  res.status(201).json(rows[0])
}

const update = async (req, res) => {
  const { id } = req.params
  const { name, type } = req.body

  const { rows } = await pool.query(
    `UPDATE accounts
     SET name = $1, type = $2
     WHERE id = $3 AND user_id = $4
     RETURNING *`,
    [name, type, id, req.user.id]
  )

  if (rows.length === 0) {
    return res.status(404).json({ error: 'Cuenta no encontrada' })
  }

  res.json(rows[0])
}

const remove = async (req, res) => {
  const { id } = req.params

  const { rowCount } = await pool.query(
    'DELETE FROM accounts WHERE id = $1 AND user_id = $2',
    [id, req.user.id]
  )

  if (rowCount === 0) {
    return res.status(404).json({ error: 'Cuenta no encontrada' })
  }

  res.status(204).send()
}

module.exports = { getAll, create, update, remove }
