import express from 'express'
import multer from 'multer'
import fs from 'fs'
import path from 'path'
import mammoth from 'mammoth'
import { fileURLToPath } from 'url'
import { createRequire } from 'module'
import { extractEventsFromText } from '../src/extract.js'

const require = createRequire(import.meta.url)
const pdfParse = require('pdf-parse/lib/pdf-parse.js')

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
let basePort = Number(process.env.PORT) || 3000

const uploadsDir = path.join(__dirname, 'uploads')
if (!fs.existsSync(uploadsDir)) {
	fs.mkdirSync(uploadsDir, { recursive: true })
}
const upload = multer({ dest: uploadsDir })

app.use(express.json({ limit: '10mb' }))
app.use(express.static(path.join(__dirname, '..', 'public')))

app.post('/api/upload', upload.single('file'), async (req, res) => {
	try {
		if (!req.file) return res.status(400).json({ error: 'No file uploaded' })
		const filePath = req.file.path
		const originalName = req.file.originalname.toLowerCase()
		let text = ''
		if (originalName.endsWith('.pdf')) {
			const dataBuffer = fs.readFileSync(filePath)
			const data = await pdfParse(dataBuffer)
			text = data.text
		} else if (originalName.endsWith('.docx') || originalName.endsWith('.doc')) {
			const buffer = fs.readFileSync(filePath)
			const result = await mammoth.extractRawText({ buffer })
			text = result.value
		} else {
			fs.unlinkSync(filePath)
			return res.status(400).json({ error: 'Unsupported file type' })
		}
		fs.unlinkSync(filePath)
		const { events, warnings, unmatched } = extractEventsFromText(text)
		return res.json({ events, warnings, unmatched })
	} catch (err) {
		console.error(err)
		return res.status(500).json({ error: 'Failed to process file' })
	}
})

app.post('/api/parse-text', async (req, res) => {
	try {
		const { text } = req.body || {}
		if (!text) return res.status(400).json({ error: 'Missing text' })
		const { events, warnings, unmatched } = extractEventsFromText(text)
		return res.json({ events, warnings, unmatched })
	} catch (err) {
		console.error(err)
		return res.status(500).json({ error: 'Failed to parse text' })
	}
})

function startServer(tryPort, attemptsLeft) {
	const server = app.listen(tryPort, () => {
		console.log(`Server running on http://localhost:${tryPort}`)
	})
	server.on('error', (err) => {
		if (err && err.code === 'EADDRINUSE' && attemptsLeft > 0) {
			const nextPort = tryPort + 1
			console.warn(`Port ${tryPort} busy, retrying on ${nextPort}...`)
			startServer(nextPort, attemptsLeft - 1)
		} else {
			console.error('Failed to start server:', err)
			process.exit(1)
		}
	})
}

startServer(basePort, 10) 