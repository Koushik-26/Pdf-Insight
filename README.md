# PDF Analyzer

A web app that lets you upload a PDF and ask questions about it using Google's Gemini AI. Chat history is stored in a PostgreSQL database.

## Tech Stack

- **Backend**: Node.js, Express, Multer
- **AI**: Google Gemini 2.0 Flash (`@google/generative-ai`) — latest stable model
- **Database**: PostgreSQL (`pg`)
- **Templating**: EJS
- **PDF Parsing**: `pdf-text-extract`

## Prerequisites

- Node.js 18+
- PostgreSQL running locally (or remote)
- A Google Gemini API key → [Get one here](https://aistudio.google.com/app/apikey)

## Setup

**1. Clone and install dependencies**
```bash
npm install
```

**2. Create your `.env` file**  
Copy the example and fill in your values:
```
API_KEY=your_gemini_api_key

DB_HOST=localhost
DB_PORT=5432
DB_NAME=pdf_analyzer
DB_USER=postgres
DB_PASSWORD=your_postgres_password
```

**3. Create the database**
```sql
CREATE DATABASE pdf_analyzer;
```
> The `chat_history` table is created automatically on first run.

**4. Run the app**
```bash
node index.js
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Data (Optional)

To pre-populate the chat with realistic sample Q&A entries for a quick preview:

```bash
node seed.js
```

This inserts 5 example conversations about a sample research paper so you can see the UI in action immediately — without needing to upload a real PDF first.

> **Note:** The seed script is safe to run; it skips insertion if data already exists.

## Usage

1. Click the **paperclip icon** to attach a PDF file.
2. Type your question in the text box.
3. Hit **Send** — Gemini 2.0 Flash will read the PDF and reply.
4. Click **Clear Chat** in the header to wipe the history.

## Model

This app uses `gemini-2.0-flash`, Google's latest generally available model as of 2025. It offers significantly improved reasoning, accuracy, and speed over the 1.5 generation. See the [official model docs](https://ai.google.dev/gemini-api/docs/models/gemini) for details.

## Project Structure

```
├── db.js          # PostgreSQL connection + query helpers
├── index.js       # Express server & routes
├── seed.js        # Demo data seed script
├── views/
│   └── index.ejs  # Chat UI template
├── public/
│   └── css/
│       └── styles.css
├── uploads/       # Temp storage for uploaded PDFs
└── .env           # Environment variables (not committed)
```
