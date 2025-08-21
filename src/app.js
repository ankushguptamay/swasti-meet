require("dotenv").config();

const express = require("express");
const app = express();
const server = require("http").Server(app);
const io = require("socket.io")(server);
const stream = require("./ws/stream");
const path = require("path");
const favicon = require("serve-favicon");
const bodyParser = require("body-parser");
const { getVideoIdFromBunny } = require("./ws/bunny");

// Middleware
app.use(favicon(path.join(__dirname, "favicon.ico")));
app.use("/assets", express.static(path.join(__dirname, "assets")));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

app.post("/video-upload-url", async (req, res) => {
  try {
    const { title } = req.body || {}; // ✅ Fix: pull `title` from req.body
    if (!title) {
      return res.status(400).json({ error: "Title required!" });
    }

    // Call your helper function to create video in Bunny
    const response = await getVideoIdFromBunny(title);

    res.json({ status: 200, data: response });
  } catch (err) {
    console.error("Error creating video:", err);
    res.status(500).json({ error: err.message });
  }
});

// WebSocket for streaming
io.of("/stream").on("connection", stream);

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
