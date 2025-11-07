// pinata-server.js
import express from "express";
import axios from "axios";
import FormData from "form-data";
import bodyParser from "body-parser";
import dotenv from "dotenv";
dotenv.config();

import cors from "cors";



const app = express();
app.use(bodyParser.json({ limit: "10mb" }));
app.use(cors());

const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_SECRET_API_KEY = process.env.PINATA_SECRET_API_KEY;

app.post("/upload-to-pinata", async (req, res) => {
  try {
    const { imageUrl } = req.body;
    if (!imageUrl) return res.status(400).json({ error: "Image URL required" });

    const response = await axios.get(imageUrl, { responseType: "arraybuffer" });
    const buffer = Buffer.from(response.data);

    const form = new FormData();
    form.append("file", buffer, { filename: "upload.png" });

    const pinataRes = await axios.post(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      form,
      {
        headers: {
          ...form.getHeaders(),
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_SECRET_API_KEY,
        },
      }
    );

    const cid = pinataRes.data.IpfsHash;
    res.json({ cid });
  } catch (err) {
    console.log(err?.response?.data || err.message);
    res.status(500).json({ error: "Upload failed" });
  }
});

const PORT = 4000;
app.listen(PORT, () => console.log(`🚀 Pinata server running on http://localhost:${PORT}`));
