// Prints the questions Harald could not answer, most asked first.
// Usage (from the server folder):  npm run unanswered
import { summariseUnanswered, LOG_FILE } from '../services/unansweredLog.js';

const rows = summariseUnanswered();

if (rows.length === 0) {
    console.log(`No unanswered questions logged yet (${LOG_FILE}).`);
} else {
    console.log(`Questions Harald could not answer (${rows.length} different):\n`);
    for (const row of rows) {
        console.log(`${String(row.count).padStart(4)}x  ${row.question}   (last: ${row.lastAsked.slice(0, 10)})`);
    }
}
