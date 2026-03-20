const express = require("express");

// This creates your server application instance
// This is my server object , everything will be built on this.
const app = express();

// A route handler (callback), it means it is even based callback which executes when someone comes to / url.
app.get("/", (req, res) => {
  res.send("Hello.");
});

app.post("/", (req, res) => {
  res.send("POST request.");
});

app.put("/", (req, res) => {
  res.send("PUT(Full Update) request");
});

app.patch("/", (req, res) => {
  res.send("PATCH(Partial Update) request");
});

app.delete("/", (req, res) => {
  res.send("DELETE request");
});

// Callback function that runs when the server is ready to run at PORT 8000
app.listen(8000, () => {
  console.log("Server is running at PORT : 8000");
});
