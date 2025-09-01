const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());

const db = require("./db");
const serviceControllers = require("./controllers/serviceControllers");
const subscriptionControllers = require("./controllers/subscriptionControllers");
const filterDb = require("./controllers/filterDb");
const monthlysubControllers = require("./controllers/monthlysubControllers");
const channel = require("./controllers/channel");
const FilterMonDb = require("./controllers/filterMonDb")
app.get("/", (req, res) => {
  return res.json({ message: "Welcome to the Backend API" });
});

app.get("/users", serviceControllers.getService);
app.get("/subscription", subscriptionControllers.getSubscription);
app.get("/filter", filterDb.getFilter);
app.get("/monsubscription", monthlysubControllers.getMonSubscription);
app.get("/channel", channel.getChannel);
app.get("/monfilter", FilterMonDb.getMonFilter)

app.listen(8081, () => {
  console.log("listening");
});
