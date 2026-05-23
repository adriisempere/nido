const pool = require('../db')

const getAll = async (req, res) => {
  const { type, categoryId, accountId, startDate, endDate } = req.query

  let sql = `SELECT t.*,
                    c.name AS category_name, c.color AS category_color, c.icon AS category_icon,
                    a.name AS account_name
             FROM transactions t
             LEFT JOIN categories c ON t.category_id = c.id
             JOIN accounts a ON t.account_id = a.id
             WHERE t.user_id = $1`
  const params = [req.user.id]
  let index = 2

  if (type) {
    sql += ` AND t.type = $${index++}`
    params.push(type)
  }
  if (categoryId) {
    sql += ` AND t.category_id = $${index++}`
    params.push(categoryId)
  }
  if (accountId) {
    sql += ` AND t.account_id = $${index++}`
    params.push(accountId)
  }
  if (startDate) {
    sql += ` AND t.date >= $${index++}`
    params.push(startDate)
  }
  if (endDate) {
    sql += ` AND t.date <= $${index++}`
    params.push(endDate)
  }

  sql += ' ORDER BY t.date DESC, t.created_at DESC'

  const { rows } = await pool.query(sql, params)
  res.json(rows)
}

const create = async (req, res) => {
  const { category_id, account_id, amount, type, date, note } = req.body

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const { rows } = await client.query(
      `INSERT INTO transactions (user_id, category_id, account_id, amount, type, date, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.user.id, category_id, account_id, amount, type, date, note]
    )

    await client.query(
      `UPDATE accounts
       SET balance = balance + $1
       WHERE id = $2 AND user_id = $3`,
      [type === 'income' ? amount : -amount, account_id, req.user.id]
    )

    await client.query('COMMIT')

    res.status(201).json(rows[0])
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

const update = async (req, res) => {
  const { id } = req.params
  const { category_id, account_id, amount, type, date, note } = req.body

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const { rows: oldRows } = await client.query(
      'SELECT amount, type, account_id FROM transactions WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    )

    if (oldRows.length === 0) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'Transacción no encontrada' })
    }

    const old = oldRows[0]

    await client.query(
      `UPDATE accounts
       SET balance = balance - $1
       WHERE id = $2 AND user_id = $3`,
      [old.type === 'income' ? old.amount : -old.amount, old.account_id, req.user.id]
    )

    await client.query(
      `UPDATE accounts
       SET balance = balance + $1
       WHERE id = $2 AND user_id = $3`,
      [type === 'income' ? amount : -amount, account_id, req.user.id]
    )

    const { rows } = await client.query(
      `UPDATE transactions
       SET category_id = $1, account_id = $2, amount = $3, type = $4, date = $5, note = $6
       WHERE id = $7 AND user_id = $8
       RETURNING *`,
      [category_id, account_id, amount, type, date, note, id, req.user.id]
    )

    await client.query('COMMIT')

    res.json(rows[0])
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

const remove = async (req, res) => {
  const { id } = req.params

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const { rows } = await client.query(
      'SELECT amount, type, account_id FROM transactions WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    )

    if (rows.length === 0) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'Transacción no encontrada' })
    }

    const t = rows[0]

    await client.query(
      `UPDATE accounts
       SET balance = balance - $1
       WHERE id = $2 AND user_id = $3`,
      [t.type === 'income' ? t.amount : -t.amount, t.account_id, req.user.id]
    )

    await client.query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    )

    await client.query('COMMIT')

    res.status(204).send()
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

module.exports = { getAll, create, update, remove }
