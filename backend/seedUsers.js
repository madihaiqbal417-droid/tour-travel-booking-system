const pool = require("./db");
const bcrypt = require("bcryptjs");

const users = [
  { name: "Admin", email: "admin@example.com", password: "admin123", role: "admin" },
  { name: "Ayesha Khan", email: "ayesha@example.com", password: "customer123", role: "customer" },
  { name: "Ali Raza", email: "ali@example.com", password: "customer123", role: "customer" },
  { name: "Sana Malik", email: "sana@example.com", password: "customer123", role: "customer" },
  { name: "Hamza Tariq", email: "hamza@example.com", password: "customer123", role: "customer" },
  { name: "Zainab Noor", email: "zainab@example.com", password: "customer123", role: "customer" }
];

const seedUsers = async () => {
  try {
    for (const user of users) {
      const hashed = await bcrypt.hash(user.password, 10);

      await pool.execute(
        "INSERT IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [user.name, user.email, hashed, user.role]
      );
    }
    console.log("Users seeded");
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await pool.end();
  }
};

seedUsers();