import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import extract from "pdf-text-extract";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import { initDB, saveMessage, getHistory, clearHistory } from "./db.js";

dotenv.config();

const port = 3000;
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Validate required env vars
if (!process.env.API_KEY) {
  console.error("API_KEY not found in .env file.");
  process.exit(1);
}

// Gemini AI setup
const genAI = new GoogleGenerativeAI(process.env.API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");

// File upload setup
const upload = multer({ dest: path.join(__dirname, "uploads") });

// GET / — render chat history from DB
app.get("/", async (req, res) => {
  const status = req.query.status || null;
  const history = await getHistory();
  res.render("index", { history, status });
});

// POST /post — upload PDF, ask AI, save to DB
app.post("/post", upload.single("pdfFile"), async (req, res) => {
  const { input } = req.body;
  const pdfFile = req.file;

  if (!pdfFile) return res.redirect("/?status=nofile");

  extract(pdfFile.path, { splitPages: false }, async (err, pages) => {
    // Clean up uploaded file regardless of outcome
    fs.unlink(pdfFile.path, () => {});

    if (err) {
      console.error("PDF extraction error:", err);
      return res.redirect("/?status=pdferror");
    }

    try {
      const chat = model.startChat({
        history: [
          { role: "user", parts: [{ text: pages.join("\n") }] },
          { role: "model", parts: [{ text: "How can I help you with this document?" }] },
        ],
      });

      const result = await chat.sendMessageStream(input);
      let aiResponse = "";
      for await (const chunk of result.stream) {
        aiResponse += chunk.text();
      }

      await saveMessage(input, aiResponse);
      res.redirect("/?status=success");
    } catch (aiError) {
      console.error("AI error:", aiError);
      res.redirect("/?status=aierror");
    }
  });
});

// POST /clear — clear all DB history
app.post("/clear", async (req, res) => {
  await clearHistory();
  res.redirect("/");
});

// Start server after DB is ready
initDB().then(() => {
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
});
