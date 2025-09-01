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
    // Query with LIMIT and OFFSET for data retrieval
    const dataQuery = `
      SELECT 
        service_id, 
        price,
        service_name, 
        network, 
        channel, 
        subscription_date, 
        SUM(subscription_count) AS subscription_count, 
        SUM(unsubscription_count) AS unsubscription_count, 
        SUM(renewal_count) AS renewal_count, 
        SUM(subscription_revenue) AS subscription_revenue, 
        SUM(renewal_revenue) AS renewal_revenue, 
        SUM(total_revenue) AS total_revenue
      FROM 
        subscription_summary
      WHERE service_name LIKE ?
        AND network LIKE ?
        AND channel LIKE ?
        AND subscription_date BETWEEN ? AND ?
      GROUP BY service_id, subscription_date
      LIMIT ? OFFSET ?
    `;

    // Count query for total count of rows that match criteria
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

    const params = [
      `%${searchQuery}%`,
      `%${network}%`,
      `%${channel}%`,
      start_date,
      end_date,
      limit,
      offset,
    ];

    const countParams = [
      `%${searchQuery}%`,
      `%${network}%`,
      `%${channel}%`,
      start_date,
      end_date,
    ];

    // Execute both queries
    db.query(dataQuery, params, (dataErr, dataResult) => {
      if (dataErr) return reject(dataErr);

      db.query(countQuery, countParams, (countErr, countResult) => {
        if (countErr) return reject(countErr);

        // Check if any results were returned
        if (!dataResult || dataResult.length === 0) {
          return resolve({ message: "No data found", data: [], total: 0 });
        }

        // Pass both data and total count to the resolver
        resolve({ data: dataResult, total: countResult[0].total });
      });
    });
  });
};

const getFilter = async (req, res) => {
  try {
    const searchQuery = req.query.search || "";
    const network = req.query.network || "";
    const channel = req.query.channel || "";
    let start_date = req.query.start_date || "";
    let end_date = req.query.end_date || "";
    const limit = parseInt(req.query.limit) || 40;
    const offset = parseInt(req.query.offset) || 0;

    // Default date range
    if (start_date === "") start_date = "1970-01-01";
    if (end_date === "") end_date = "2030-12-31";

    // Fetch filtered data and total count
    const result = await filterDatabase(
      searchQuery,
      network,
      channel,
      start_date,
      end_date,
      limit,
      offset
    );

    // Format the data results
    const formattedResult = result.data.map((item) => ({
      ...item,
      subscription_date: new Date(item.subscription_date).toLocaleString(
        "en-US",
        {
          timeZone: "Africa/Lagos",
          year: "numeric",
          month: "short",
          day: "numeric",
        }
      ),
    }));

    // Send JSON response with pagination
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

module.exports = {
  getFilter,
};
