const express = require("express");

const app = express();

app.get("/", (req, res) => {
  res.send("hello");
});

app.listen(8000, () => {
  console.log("Server is running at PORT : 8000");
});
