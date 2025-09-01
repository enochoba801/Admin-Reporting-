const db = require("../db");

const queryDatabase = async () => {
  return new Promise((resolve, reject) => {
    db.query(`SELECT * FROM services`, (err, result) => {
      if (err) return reject(err);
      if (!result || result.length === 0) {
        return resolve({ message: "No data found" });
      }
      resolve(result);
    });
  });
};

const getService = async (req, res) => {
  try {
    const result = await queryDatabase();
    return res.json(result);
  } catch (err) {
    console.error("Error fetching service:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Export getService as a named export
exports.getService = getService;
