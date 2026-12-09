import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

/*
 * Records every question Harald did not understand, one JSON object per line,
 * so the team can see what visitors ask and write answers for it.
 * Read it with:  npm run unanswered
 *
 * The log holds whatever visitors typed, so it stays on this machine
 * (server/logs/ is git-ignored).
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const LOG_DIR = path.join(__dirname, '..', 'logs');
export const LOG_FILE = path.join(LOG_DIR, 'unanswered.jsonl');

export function logUnanswered(message, logFile = LOG_FILE) {
    const entry = JSON.stringify({ time: new Date().toISOString(), message: String(message).slice(0, 300) });
    fs.mkdir(path.dirname(logFile), { recursive: true }, (dirErr) => {
        if (dirErr) return console.error('Could not create log folder:', dirErr.message);
        fs.appendFile(logFile, entry + '\n', (err) => {
            if (err) console.error('Could not write unanswered log:', err.message);
        });
    });
}

/** Groups the log by question (case/punctuation-insensitive), most asked first. */
export function summariseUnanswered(logFile = LOG_FILE) {
    if (!fs.existsSync(logFile)) return [];
    const groups = new Map();

    for (const line of fs.readFileSync(logFile, 'utf-8').split(/\r?\n/)) {
        if (!line.trim()) continue;
        let entry;
        try {
            entry = JSON.parse(line);
        } catch {
            continue; // skip a damaged line rather than failing
        }
        const key = String(entry.message).toLowerCase().replace(/[^\w\s']/g, '').replace(/\s+/g, ' ').trim();
        if (!key) continue;
        const group = groups.get(key) || { question: entry.message, count: 0, lastAsked: entry.time };
        group.count += 1;
        if (entry.time > group.lastAsked) group.lastAsked = entry.time;
        groups.set(key, group);
    }
    return [...groups.values()].sort((a, b) => b.count - a.count || b.lastAsked.localeCompare(a.lastAsked));
}
