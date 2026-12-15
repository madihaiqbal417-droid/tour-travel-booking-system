const fs = require("fs");
const path = require("path");
const pool = require("../db");

const removeFile = (imagePath) => {
  if (!imagePath) return;
  const fullPath = path.join(__dirname, "..", imagePath);
  fs.unlink(fullPath, () => {});
};

const validateDestination = (body) => {
  const { name, province, description, latitude, longitude } = body;
  if (!name || !province || !description || latitude === undefined || longitude === undefined) {
    return "name, province, description, latitude and longitude are required";
  }
  if (isNaN(latitude) || latitude < -90 || latitude > 90) {
    return "latitude must be a number between -90 and 90";
  }
  if (isNaN(longitude) || longitude < -180 || longitude > 180) {
    return "longitude must be a number between -180 and 180";
  }
  return null;
};

const getDestinations = async (req, res) => {
  const search = (req.query.search || "").trim();
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 6, 1), 50);
  const offset = (page - 1) * limit;
  const like = "%" + search + "%";

  try {
    const [countRows] = await pool.query(
      "SELECT COUNT(*) AS total FROM destinations WHERE name LIKE ? OR province LIKE ?",
      [like, like]
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      "SELECT * FROM destinations WHERE name LIKE ? OR province LIKE ? ORDER BY id LIMIT ? OFFSET ?",
      [like, like, limit, offset]
    );

    res.json({
      data: rows,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};

const getDestinationById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute("SELECT * FROM destinations WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Destination not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};

const createDestination = async (req, res) => {
  const error = validateDestination(req.body);
  if (error) {
    if (req.file) removeFile("uploads/" + req.file.filename);
    return res.status(400).json({ message: error });
  }

  const { name, province, description, latitude, longitude } = req.body;
  const image = req.file ? "/uploads/" + req.file.filename : null;

  try {
    const [result] = await pool.execute(
      "INSERT INTO destinations (name, province, description, image, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?)",
      [name, province, description, image, latitude, longitude]
    );
    res.status(201).json({ message: "Destination created", id: result.insertId });
  } catch (err) {
    console.log(err);
    if (req.file) removeFile("uploads/" + req.file.filename);
    res.status(500).json({ message: "Database error" });
  }
};

const updateDestination = async (req, res) => {
  const { id } = req.params;

  const error = validateDestination(req.body);
  if (error) {
    if (req.file) removeFile("uploads/" + req.file.filename);
    return res.status(400).json({ message: error });
  }

  const { name, province, description, latitude, longitude } = req.body;

  try {
    const [rows] = await pool.execute("SELECT image FROM destinations WHERE id = ?", [id]);
    if (rows.length === 0) {
      if (req.file) removeFile("uploads/" + req.file.filename);
      return res.status(404).json({ message: "Destination not found" });
    }

    const oldImage = rows[0].image;
    const image = req.file ? "/uploads/" + req.file.filename : oldImage;

    await pool.execute(
      "UPDATE destinations SET name = ?, province = ?, description = ?, image = ?, latitude = ?, longitude = ? WHERE id = ?",
      [name, province, description, image, latitude, longitude, id]
    );

    if (req.file && oldImage) removeFile(oldImage.replace("/", ""));

    res.json({ message: "Destination updated" });
  } catch (err) {
    console.log(err);
    if (req.file) removeFile("uploads/" + req.file.filename);
    res.status(500).json({ message: "Database error" });
  }
};

const deleteDestination = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.execute("SELECT image FROM destinations WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Destination not found" });
    }

    await pool.execute("DELETE FROM destinations WHERE id = ?", [id]);

    if (rows[0].image) removeFile(rows[0].image.replace("/", ""));

    res.json({ message: "Destination deleted" });
  } catch (err) {
    console.log(err);
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message: "Cannot delete: this destination still has packages",
      });
    }
    res.status(500).json({ message: "Database error" });
  }
};

module.exports = {
  getDestinations,
  getDestinationById,
  createDestination,
  updateDestination,
  deleteDestination,
};