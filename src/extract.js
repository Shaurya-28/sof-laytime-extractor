import * as chrono from 'chrono-node'

const EVENT_KEYWORDS = [
	'berth', 'anchorage', 'shift', 'shifting', 'cargo', 'loading', 'discharge', 'discharging',
	'ballast', 'deballast', 'draft survey', 'hose connection', 'hose disconnection',
	'pilot on board', 'pilot off', 'tug', 'mooring', 'unmooring', 'gangway', 'hold', 'hatch', 'cleaning',
	'customs', 'immigration', 'free pratique', 'nor tendered', 'nor accepted', 'laytime', 'stop', 'resume', 'rain', 'weather'
]

function normalizeWhitespace(text) {
	return text.replace(/\r/g, '')
		.replace(/[\t\f\v]+/g, ' ')
		.replace(/\u00A0/g, ' ')
		.replace(/ +/g, ' ')
}

function splitLinesSmart(text) {
	return text.split(/\n+/).map(l => l.trim()).filter(Boolean)
}

function isLikelyEventLine(line) {
	const lower = line.toLowerCase()
	return EVENT_KEYWORDS.some(k => lower.includes(k)) || /\b(from|to|start|end|stopped|resumed|commenced|completed|cease|resume)\b/i.test(line)
}

function parseDateTimesInLine(line, referenceDate) {
	const results = chrono.parse(line, referenceDate)
	if (!results || results.length === 0) return []
	return results.map(r => ({
		text: r.text,
		start: r.start?.date() || null,
		end: r.end?.date() || null,
		index: r.index
	}))
}

function inferEventName(line) {
	const cleaned = line.replace(/\s{2,}/g, ' ').trim()
	return cleaned.length > 200 ? cleaned.slice(0, 200) + '…' : cleaned
}

export function extractEventsFromText(rawText) {
	const warnings = []
	if (!rawText || rawText.trim().length === 0) {
		return { events: [], warnings: ['Empty document'], unmatched: [] }
	}
	const text = normalizeWhitespace(rawText)
	const lines = splitLinesSmart(text)
	const referenceDate = new Date()
	const events = []
	const consumed = new Array(lines.length).fill(false)

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i]
		if (!isLikelyEventLine(line)) continue
		const dateResults = parseDateTimesInLine(line, referenceDate)
		if (dateResults.length === 0) continue
		let start = null
		let end = null
		for (const r of dateResults) {
			if (!start) start = r.start
			else if (!end) end = r.start || r.end
		}
		const name = inferEventName(line)
		events.push({ name, start: start ? start.toISOString() : null, end: end ? end.toISOString() : null, source: line })
		consumed[i] = true
	}

	const merged = []
	for (const e of events) {
		const last = merged[merged.length - 1]
		if (last && last.name === e.name && !last.end && e.end) {
			last.end = e.end
		} else {
			merged.push(e)
		}
	}

	const unmatched = lines.filter((l, idx) => !consumed[idx])
	if (merged.length === 0) warnings.push('No events detected. Provide clearer scans or text.')
	return { events: merged, warnings, unmatched }
} 