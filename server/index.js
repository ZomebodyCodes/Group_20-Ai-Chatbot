import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { respond, capMessage } from './services/conversation.js';
import { logUnanswered } from './services/unansweredLog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;
const responsesPath = path.join(__dirname, 'responses.json');

app.use(cors());
app.use(express.json());

function loadResponses() {
    const raw = fs.readFileSync(responsesPath, 'utf-8');
    return JSON.parse(raw);
}

app.post('/api/chat', (req, res) => {
    try {
        const { message = '', lastReply = '', memory = null } = req.body;
        const cappedMessage = capMessage(message);
        const knowledgeBase = loadResponses();
        const result = respond(cappedMessage, knowledgeBase, memory, String(lastReply));
        if (result.unanswered) logUnanswered(cappedMessage);
        res.json(result);
    } catch (err) {
        console.error('Error processing chat message:', err);
        res.status(500).json({ error: 'Failed to process message.' });
    }
});

app.get('/api/timeline', (req, res) => {
    try {
        const data = loadResponses();
        res.json(data.timeline || []);
    } catch (err) {
        console.error('Error reading timeline:', err);
        res.status(500).json({ error: 'Failed to load timeline.' });
    }
});

app.listen(PORT, () => {
    console.log(`Harald Hardrada server running on http://localhost:${PORT}`);
});
