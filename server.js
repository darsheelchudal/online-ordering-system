// 1. Import the Express framework to create a web server easily
const express = require("express");

// 2. Import the 'path' module to handle and transform file paths safely across different Operating Systems
const path = require("path");

// 3. Initialize the Express application; 'app' is the central object used to configure the server
const app = express();

// 4. Register 'Middleware' to serve static files (like images, CSS, JS) from a folder named "public"
// path.join(__dirname, "public") creates an absolute path to that folder so the server always finds it
app.use(express.static(path.join(__dirname, "public")));

// 5. Define a Route Handler for HTTP GET requests sent to the root URL ("/")
// When a user visits http://localhost:8000/, this callback function executes
app.get("/", (req, res) => {
  // 6. Send a simple text response back to the client's browser
  res.send("Hello.");
});

/* 7. HTTP METHOD EXPLANATIONS (Commented out):
 */

// POST: Used to "Create" or send new data to the server (e.g., submitting a signup form)
// app.post("/", (req, res) => {
//   res.send("POST request.");
// });

// PUT: Used to "Replace" or fully update an existing resource with new data
// app.put("/", (req, res) => {
//   res.send("PUT(Full Update) request");
// });

// PATCH: Used to "Modify" or partially update a specific part of an existing resource
// app.patch("/", (req, res) => {
//   res.send("PATCH(Partial Update) request");
// });

// DELETE: Used to "Remove" a specific resource from the server
// app.delete("/", (req, res) => {
//   res.send("DELETE request");
// });

// 8. Start the server and tell it to "listen" for incoming connections on Port 8000
// The arrow function is a 'callback' that runs only once the server is successfully up and running
app.listen(8000, () => {
  // 9. Log a message to the terminal so the developer knows the server is ready
  console.log("Server is running at PORT : 8000");
});
