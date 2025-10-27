const http = require("http");
const express = require("express");
require("dotenv").config();
const app = require("./app");
const port=process.env.PORT;
const connectDB = require("./db");

connectDB();
const server = http.createServer(app);

server.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
   