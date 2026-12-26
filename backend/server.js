const dns = require("dns");

if (!process.env.VERCEL) {
    dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

app.use(cors());
app.use(express.json());

let dbPromise = null;

async function connectToDatabase() {
    if (mongoose.connection.readyState === 1) {
        return;
    }
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI environment variable is not configured");
    }
    if (!dbPromise) {
        dbPromise = mongoose
            .connect(process.env.MONGO_URI, {
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 5000
            })
            .catch((err) => {
                dbPromise = null;
                throw err;
            });
    }
    await dbPromise;
}

app.use("/api", async (_req, res, next) => {
    try {
        await connectToDatabase();
        next();
    } catch (error) {
        console.error("MongoDB Connection Error:", error.message);
        res.status(503).json({ message: "Database connection unavailable" });
    }
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Product routes
app.use("/api/products", productRoutes);

// Order routes
app.use("/api/orders", orderRoutes);

// Home route
app.get("/", (_req, res) => {
    res.send("E-Commerce Backend is Running!");
});

if (require.main === module) {
    connectToDatabase()
        .then(() => {
            console.log("MongoDB Connected Successfully");
            const PORT = process.env.PORT || 5000;
            app.listen(PORT, () => {
                console.log(`Server running on port ${PORT}`);
            });
        })
        .catch((error) => {
            console.error("MongoDB Connection Error:", error.message);
        });
}

module.exports = app;
