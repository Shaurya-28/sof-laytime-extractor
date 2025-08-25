import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const pdfjsLib = require('pdfjs-dist')
require('pdfjs-dist/build/pdf.worker.js')

export async function extractTextWithPdfJs(filePath) {
	const data = new Uint8Array(fs.readFileSync(filePath))
	const loadingTask = pdfjsLib.getDocument({ data })
	const doc = await loadingTask.promise
	let text = ''
	for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
		const page = await doc.getPage(pageNum)
		const content = await page.getTextContent()
		const strings = content.items.map(item => item.str)
		text += strings.join(' ') + '\n'
	}
	return text
} 