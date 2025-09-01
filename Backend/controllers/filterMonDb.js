const db = require("../db");

const filterDatabase = async (
  searchQuery = "",
  network = "",
  channel = "",
  start_date = "",
  end_date = "",
  limit = 10,
  offset = 0
) => {
  return new Promise((resolve, reject) => {
    try {
      // Calculate start and end dates based on month and year
      const startDate = start_date;
      const endDate = end_date;

      const dataQuery = `
        SELECT 
          service_id, 
          service_name, 
          network, 
          channel, 
          price,
          Month(subscription_date) AS Month, 
          SUM(subscription_count) AS subscription_count, 
          SUM(unsubscription_count) AS unsubscription_count, 
          SUM(renewal_count) AS renewal_count, 
          SUM(subscription_revenue) AS subscription_revenue, 
          SUM(renewal_revenue) AS renewal_revenue, 
          SUM(total_revenue) AS total_revenue
        FROM 
          subscription_summary
        WHERE 
          service_name LIKE ?
          AND network LIKE ?
          AND channel LIKE ?
          AND subscription_date BETWEEN ? AND ?
        GROUP BY 
           Month,
           network,
          service_id, 
          service_name
          
      `;

      const countQuery = `
        SELECT COUNT(*) AS total
        FROM (
          SELECT service_id 
          FROM subscription_summary
          WHERE service_name LIKE ?
            AND network LIKE ?
            AND channel LIKE ?
            AND subscription_date BETWEEN ? AND ?
          GROUP BY service_id, subscription_date
        ) AS filtered_data
      `;

      const dataParams = [
        `%${searchQuery}%`,
        `%${network}%`,
        `%${channel}%`,
        startDate,
        endDate,
      ];

      const countParams = [
        `%${searchQuery}%`,
        `%${network}%`,
        `%${channel}%`,
        startDate,
        endDate,
      ];

      db.query(dataQuery, dataParams, (dataErr, dataResult) => {
        if (dataErr) return reject(dataErr);

        db.query(countQuery, countParams, (countErr, countResult) => {
          if (countErr) return reject(countErr);

          if (!dataResult || dataResult.length === 0) {
            return resolve({ message: "No data found", data: [], total: 0 });
          }

          resolve({ data: dataResult, total: countResult[0].total });
        });
      });
    } catch (err) {
      reject(err);
    }
  });
};

const getMonFilter = async (req, res) => {
  try {
    const start_date = req.query.start_date;
    const end_date = req.query.end_date;
    const searchQuery = req.query.search || "";
    const network = req.query.network || "";
    const channel = req.query.channel || "";
    const limit = parseInt(req.query.limit) || 40;
    const offset = parseInt(req.query.offset) || 0;

    const result = await filterDatabase(
      searchQuery,
      network,
      channel,
      start_date,
      end_date,
      limit,
      offset
    );

    const formattedResult = result.data.map((item) => ({
      ...item,
      subscription_date: item.Month
        ? new Date(
            `${start_date.split("-")[0]}-${String(item.Month).padStart(
              2,
              "0"
            )}-01`
          ).toLocaleString("en-NG", {
            timeZone: "Africa/Lagos",
            year: "numeric",
            month: "short",
          })
        : null,
    }));

    res.json({
      data: formattedResult,
      pagination: {
        limit,
        offset,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
};

exports.getMonFilter = getMonFilter;
