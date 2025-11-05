const express = require("express");
const fetch = require("node-fetch");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.static("../")); // serve frontend files

app.post("/download", async (req, res) => {
  const { videoUrl } = req.body;

  if (!videoUrl) return res.status(400).send("No video URL provided");

  try {
    const response = await fetch(videoUrl);
    if (!response.ok) throw new Error("Failed to fetch video");

    const fileName = path.basename(videoUrl);
    const filePath = path.join(__dirname, fileName);
    const fileStream = fs.createWriteStream(filePath);

    // Pipe response to file and wait until finish
    response.body.pipe(fileStream);
    fileStream.on("finish", () => {
      fileStream.close(() => {
        res.download(filePath, fileName, (err) => {
          if (err) console.error(err);
          fs.unlinkSync(filePath); // delete after download
        });
      });
    });

    fileStream.on("error", (err) => {
      console.error(err);
      res.status(500).send("Download failed");
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Download failed");
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});