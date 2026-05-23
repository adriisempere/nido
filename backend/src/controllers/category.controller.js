const pool = require('../db')

const getAll = async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM categories WHERE user_id = $1 ORDER BY name',
    [req.user.id]
  )
  res.json(rows)
}

const create = async (req, res) => {
  const { name, color, icon, type } = req.body

  const { rows } = await pool.query(
    `INSERT INTO categories (user_id, name, color, icon, type)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [req.user.id, name, color, icon, type]
  )

  res.status(201).json(rows[0])
}

const update = async (req, res) => {
  const { id } = req.params
  const { name, color, icon, type } = req.body

  const { rows } = await pool.query(
    `UPDATE categories
     SET name = $1, color = $2, icon = $3, type = $4
     WHERE id = $5 AND user_id = $6
     RETURNING *`,
    [name, color, icon, type, id, req.user.id]
  )

  if (rows.length === 0) {
    return res.status(404).json({ error: 'Categoría no encontrada' })
  }

  res.json(rows[0])
}

const remove = async (req, res) => {
  const { id } = req.params

  const { rowCount } = await pool.query(
    'DELETE FROM categories WHERE id = $1 AND user_id = $2',
    [id, req.user.id]
  )

  if (rowCount === 0) {
    return res.status(404).json({ error: 'Categoría no encontrada' })
  }

  res.status(204).send()
}

module.exports = { getAll, create, update, remove }
