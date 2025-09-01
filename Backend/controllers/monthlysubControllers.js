const db = require("../db");
const queryDatabase = async (limit, offset) => {
  return new Promise((resolve, reject) => {
    db.query(
      `SELECT * 
       FROM subscription_summary
       group by service_id, network,MONTH(subscription_date), channel
       ORDER BY subscription_date DESC 
       LIMIT ? 
       OFFSET ?`,
      [limit, offset],
      (err, result) => {
        if (err) return reject(err);
        if (!result || result.length === 0) {
          return resolve({ message: "No data found" });
        }
        resolve(result);
      }
    );
  });
};

const getMonSubscription = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10000;
    if (limit < 1 || limit > 10000) {
      return res
        .status(400)
        .json({ message: "Limit must be between 1 and 10000" });
    }
    const page = parseInt(req.query.page) || 1;
    if (page < 1) {
      return res.status(400).json({ message: "Page must be greater than 0" });
    }

    const offset = (page - 1) * limit;

    console.log("before queryDatabase");
    const result = await queryDatabase(limit, offset);
    const formattedResult = result.map((item) => ({
      ...item,
      subscription_date: new Date(item.subscription_date).toLocaleString(
        "en-US",
        {
          timeZone: "Africa/Lagos",
          year: "numeric",
          month: "short",
        }
      ),
    }));

    res.json({
      data: formattedResult,
      pagination: {
        limit,
        offset,
        total: result.length,
      },
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
};

exports.getMonSubscription = getMonSubscription;
