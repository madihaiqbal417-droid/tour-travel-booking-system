const pool = require("./db");

const testConnection = async () => {
  try {
    const [rows] = await pool.query("SELECT 1 + 1 AS result");
    console.log("Connected to MySQL. 1 + 1 =", rows[0].result);
  } catch (error) {
    console.error("Connection failed:", error.message);
  } finally {
    await pool.end();
  }
};

testConnection();