const db = require("../db");

const queryDatabase = async () => {
  return new Promise((resolve, reject) => {
    db.query(`
       Select channel 
       from subscription_summary ss
       group by channel `, (err, result) => {
      if (err) return reject(err);
      if (!result || result.length === 0) {
        return resolve({ message: "No data found" });
      }
      resolve(result);
    });
  });
};

const getChannel = async (req, res) => {
  try {
    const result = await queryDatabase();
    return res.json(result);
  } catch (err) {
    console.error("Error fetching service:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Export getService as a named export
exports.getChannel = getChannel;
