import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors()); // autorise toutes les origines
app.use(express.json());

// Endpoint proxy : /geoloc
app.post("/geoloc", async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return res.status(400).json({ error: "Missing latitude/longitude" });
    }

    // Prépare le body attendu par l’API Index Éducation
    const body = new URLSearchParams({
      nomFonction: "geoLoc",
      lat: latitude.toString(),
      long: longitude.toString(),
    });

    // Appel à l’API officielle Pronote
    const upstream = await fetch("https://www.index-education.com/swie/geoloc.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/119 Safari/537.36",
        "Origin": "https://www.index-education.com",
        "Referer": "https://www.index-education.com/",
      },
      body,
    });

    const text = await upstream.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    res.json(data);
  } catch (err) {
    console.error("Proxy error:", err);
    res.status(500).json({ error: err.message || "proxy_failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});
