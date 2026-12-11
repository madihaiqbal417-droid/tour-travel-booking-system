const pool = require("../db");
// READ: get packages, one page at a time
// READ: get packages with filters, one page at a time
const getPackages = async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = 6;
  const offset = (page - 1) * limit;

  // build the WHERE part step by step
  const conditions = [];
  const values = [];

  if (req.query.destination) {
    conditions.push("p.destination_id = ?");
    values.push(req.query.destination);
  }
   if (req.query.minPrice && !isNaN(req.query.minPrice)) {
    conditions.push("p.price >= ?");
    values.push(Number(req.query.minPrice));
  }

  if (req.query.maxPrice && !isNaN(req.query.maxPrice)) {
    conditions.push("p.price <= ?");
    values.push(Number(req.query.maxPrice));
  }
    const month = parseInt(req.query.month);
  if (month >= 1 && month <= 12) {
    conditions.push("MONTH(p.start_date) = ?");
    values.push(month);
  }
  const whereSql = conditions.length > 0
    ? "WHERE " + conditions.join(" AND ")
    : "";

  try {
    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM packages p ${whereSql}`,
      values
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT p.id, p.destination_id, p.title, p.description, p.price,
              p.duration_days,
              DATE_FORMAT(p.start_date, '%Y-%m-%d') AS start_date,
              p.total_seats, p.seats_left, p.image,
              d.name AS destination_name
       FROM packages p
       JOIN destinations d ON d.id = p.destination_id
       ${whereSql}
       ORDER BY p.start_date
       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );

    res.json({
      data: rows,
      page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};
// READ: get one package with its day-by-day plan
const getPackageById = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.execute(
      `SELECT p.id, p.destination_id, p.title, p.description, p.price,
              p.duration_days,
              DATE_FORMAT(p.start_date, '%Y-%m-%d') AS start_date,
              p.total_seats, p.seats_left, p.image,
              d.name AS destination_name
       FROM packages p
       JOIN destinations d ON d.id = p.destination_id
       WHERE p.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Package not found" });
    }

    const [days] = await pool.execute(
      "SELECT id, day_number, title, description FROM package_days WHERE package_id = ? ORDER BY day_number",
      [id]
    );

    res.json({ ...rows[0], days });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};
// CREATE: add a new package together with its day plan
const createPackage = async (req, res) => {
  const {
    destination_id, title, description, price,
    duration_days, start_date, total_seats, image, days
  } = req.body || {};

  if (!destination_id || !title || !description || !price ||
      !duration_days || !start_date || !total_seats) {
    return res.status(400).json({ message: "Please fill in all package fields" });
  }

  if (!Array.isArray(days) || days.length === 0) {
    return res.status(400).json({ message: "At least one day is required" });
  }

  const conn = await pool.getConnection();   // one connection for the whole job

  try {
    await conn.beginTransaction();

    const [result] = await conn.execute(
      `INSERT INTO packages
       (destination_id, title, description, price, duration_days,
        start_date, total_seats, seats_left, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [destination_id, title, description, price, duration_days,
       start_date, total_seats, total_seats, image || null]
    );

    for (let i = 0; i < days.length; i++) {
      await conn.execute(
        `INSERT INTO package_days (package_id, day_number, title, description)
         VALUES (?, ?, ?, ?)`,
        [result.insertId, i + 1, days[i].title, days[i].description || null]
      );
    }

    await conn.commit();
    res.status(201).json({ id: result.insertId, title });
  } catch (error) {
    await conn.rollback();   // undo everything
    console.log(error);

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ message: "Destination does not exist" });
    }
    res.status(500).json({ message: "Database error" });
  } finally {
    conn.release();
  }
};
// UPDATE: change a package and replace its day plan
const updatePackage = async (req, res) => {
  const { id } = req.params;
  const {
    destination_id, title, description, price,
    duration_days, start_date, total_seats, image, days
  } = req.body || {};

  if (!destination_id || !title || !description || !price ||
      !duration_days || !start_date || !total_seats) {
    return res.status(400).json({ message: "Please fill in all package fields" });
  }

  if (!Array.isArray(days) || days.length === 0) {
    return res.status(400).json({ message: "At least one day is required" });
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [existing] = await conn.execute(
      "SELECT total_seats, seats_left FROM packages WHERE id = ? FOR UPDATE",
      [id]
    );

    if (existing.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Package not found" });
    }

    const booked = existing[0].total_seats - existing[0].seats_left;

    if (total_seats < booked) {
      await conn.rollback();
      return res.status(400).json({
        message: "Total seats cannot be less than the " + booked + " already booked"
      });
    }

    await conn.execute(
      `UPDATE packages
       SET destination_id = ?, title = ?, description = ?, price = ?,
           duration_days = ?, start_date = ?, total_seats = ?,
           seats_left = ?, image = COALESCE(?, image)
       WHERE id = ?`,
      [destination_id, title, description, price, duration_days,
       start_date, total_seats, total_seats - booked, image || null, id]
    );

    await conn.execute("DELETE FROM package_days WHERE package_id = ?", [id]);

    for (let i = 0; i < days.length; i++) {
      await conn.execute(
        `INSERT INTO package_days (package_id, day_number, title, description)
         VALUES (?, ?, ?, ?)`,
        [id, i + 1, days[i].title, days[i].description || null]
      );
    }

    await conn.commit();
    res.json({ message: "Package updated" });
  } catch (error) {
    await conn.rollback();
    console.log(error);

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ message: "Destination does not exist" });
    }
    res.status(500).json({ message: "Database error" });
  } finally {
    conn.release();
  }
};
// DELETE: remove a package (its days are removed automatically)
const deletePackage = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.execute(
      "DELETE FROM packages WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Package not found" });
    }

    res.json({ message: "Package deleted" });
  } catch (error) {
    console.log(error);

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message: "This package has bookings and cannot be deleted"
      });
    }
    res.status(500).json({ message: "Database error" });
  }
};
module.exports = { getPackages, getPackageById, createPackage, updatePackage, deletePackage };