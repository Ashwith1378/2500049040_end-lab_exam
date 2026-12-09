require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
const port = Number(process.env.PORT) || 3000;

app.disable("x-powered-by");
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

mongoose.connection.on("connected", () => {
  console.log("MongoDB connected.");
});

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB disconnected.");
});

mongoose.connection.on("error", (error) => {
  console.error("MongoDB connection error:", error.message);
});

app.get("/api/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  const statusCode = databaseConnected ? 200 : 503;

  res.status(statusCode).json({
    status: databaseConnected ? "ok" : "unavailable",
    httpStatus: statusCode,
    services: {
      express: {
        status: "connected",
        httpStatus: 200
      },
      mongoose: {
        status: databaseConnected ? "connected" : "disconnected",
        httpStatus: databaseConnected ? 200 : 503
      },
      mongodbAtlas: {
        status: databaseConnected ? "connected" : "disconnected",
        httpStatus: databaseConnected ? 200 : 503
      }
    },
    checkedAt: new Date().toISOString()
  });
});

app.listen(port, () => {
  console.log(`Middleware Monitor is running at http://localhost:${port}`);

  if (!process.env.MONGODB_URI) {
    console.warn("MONGODB_URI is not set. The dashboard will show MongoDB as disconnected.");
    return;
  }

  mongoose.connect(process.env.MONGODB_URI).catch((error) => {
    console.error("Unable to connect to MongoDB:", error.message);
  });
});
