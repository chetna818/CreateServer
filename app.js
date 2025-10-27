
const express = require("express");
const app = express();

const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");
app.use(express.json());



app.use("/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/post", postRoutes); 

module.exports = app;