const pool = require('../db')

const monthly = async (req, res) => {
  const now = new Date()
  const year = parseInt(req.query.year) || now.getFullYear()
  const month = parseInt(req.query.month) || (now.getMonth() + 1)

  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const endDate = new Date(year, month, 0).toISOString().split('T')[0]

  const { rows: incomeRows } = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total
     FROM transactions
     WHERE user_id = $1 AND type = 'income' AND date >= $2 AND date <= $3`,
    [req.user.id, startDate, endDate]
  )

  const { rows: expenseRows } = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total
     FROM transactions
     WHERE user_id = $1 AND type = 'expense' AND date >= $2 AND date <= $3`,
    [req.user.id, startDate, endDate]
  )

  const { rows: byCategory } = await pool.query(
    `SELECT c.id, c.name, c.color, c.icon, COALESCE(SUM(t.amount), 0) AS total
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = $1 AND t.type = 'expense' AND t.date >= $2 AND t.date <= $3
     GROUP BY c.id, c.name, c.color, c.icon
     ORDER BY total DESC`,
    [req.user.id, startDate, endDate]
  )

  const totalIncome = parseFloat(incomeRows[0].total)
  const totalExpense = parseFloat(expenseRows[0].total)

  const categories = byCategory.map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    icon: c.icon,
    total: parseFloat(c.total),
    percentage: totalExpense > 0
      ? Math.round((parseFloat(c.total) / totalExpense) * 100)
      : 0,
  }))

  res.json({
    year,
    month,
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    categories,
  })
}

module.exports = { monthly }
