# SoF Event Extractor – Laytime Intelligence

Extract events with start and end timestamps from Statement of Facts (SoF) in PDF/DOC/DOCX. Template-agnostic parsing with a clean UI to upload files, preview results, and export JSON/CSV.

## ⭐ Highlights
- Upload SoF: PDF, DOC, DOCX
- Template-agnostic event detection (keywords + NLP date parsing)
- Preview events table with source lines for traceability
- Export results as JSON and CSV
- Paste Text mode for quick testing
- Warnings and unmatched-lines panel to avoid missed events

## 🧰 Tech Stack
- Server: Node.js + Express
- Parsing: chrono-node, mammoth (DOCX), pdf-parse (PDF)
- UI: Static HTML/CSS/JS served by Express

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (recommended LTS)

### Install
```bash
npm install
```

### Run
```bash
node server/index.js
```
- The server starts on `http://localhost:3000`. If busy, it retries `3001`, `3002`, ... up to 10 ports. Check the terminal for the exact port.

### Use
1. Open the app in your browser.
2. Upload an SoF PDF/DOCX/DOC or switch to Paste Text mode.
3. Review extracted events (name, start, end, source line).
4. Download results as JSON or CSV.

## 📄 API
- `POST /api/upload`
  - `multipart/form-data` with field `file`: PDF/DOCX/DOC
  - Returns `{ events, warnings, unmatched }`
- `POST /api/parse-text`
  - `application/json` body: `{ "text": "..." }`
  - Returns `{ events, warnings, unmatched }`

Event object:
```json
{
  "name": "Loading commenced",
  "start": "2024-03-12T08:15:00.000Z",
  "end": "2024-03-13T01:40:00.000Z",
  "source": "Loading commenced 12 Mar 2024 08:15 – completed 13 Mar 2024 01:40"
}
```

## ⚠️ Notes & Troubleshooting
- Prefer text-based PDFs. Scanned image PDFs may miss events. Use Paste Text mode if needed.
- Some edge-case PDFs can fail with pdf-parse.
  - Temporary workaround: convert PDF to text externally and paste the text.
  - Roadmap below includes a robust fallback and OCR.
- If the app doesn’t open on port 3000, check the terminal for the auto-selected port.

## 🧪 Sample Phrases Detected
- NOR tendered/accepted
- Pilot on/off board
- Berthing/unberthing; mooring/unmooring
- Hose connection/disconnection
- Loading/discharging started/stopped/commenced/completed
- Weather/rain stops/resumes, cleaning, shifting, anchorage

## 🗺️ Roadmap (Shortlist-Oriented)
- Robust PDF pipeline: fallback extraction for tricky PDFs and scanned OCR
- Enriched rules: stronger regex library for common SoF phrases and cross-line pairing
- Manual review UI: inline edits, promote unmatched lines, confidence flags
- Batch processing and summary metrics
- Cloud demo deployment (Render/Fly/Heroku)

## 🧭 48-Hour Hackathon Plan (Team of 3)

- Teammate A - Shaurya Anand – Extraction & Accuracy
  - Add robust PDF fallback and OCR for scanned PDFs
  - Enforce date/time normalization and timezone handling
  - Implement rule sets for NOR, pilot on/off, (un)mooring, hose connect/disconnect, cargo start/stop, weather stop/resume
  - Confidence scoring and coverage checks

- Teammate B - Mitali Saini – UI/UX & Review
  - Manual review panel (edit/add/remove events)
  - Unmatched-lines triage with promote-to-event
  - Filters, sorting, sticky headers; responsive layout
  - Export improvements (print/PDF report)

- Teammate C - Manya Maheshwari – DevOps & Product Polish
  - File-size/type validation, timeouts, logging, error banners
  - Batch uploads, progress indicators
  - Deployment (Render/Fly/Heroku) + README polish
  - Evaluation harness with 10–20 SoFs; report coverage/accuracy

## 🖥️ Demo Script
1. Upload a DOCX and a text-based PDF – show parsing without templates.
2. Highlight paired start/end and warnings; show unmatched lines.
3. Make a quick edit (via Paste Text mode + re-parse).
4. Export JSON/CSV.
5. Show the evaluation summary slide.

## 📦 Project Structure
```
.
├─ server/
│  └─ index.js            # Express server + routes
├─ src/
│  └─ extract.js          # Template-agnostic NLP+regex extraction
├─ public/
│  └─ index.html          # Minimal UI
├─ package.json
└─ README.md
```

## 📝 License
MIT (or your preferred license)

## 🙌 Acknowledgements
- chrono-node for date/time parsing
- mammoth for DOCX text extraction

- pdf-parse for PDF text extraction 
