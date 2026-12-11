import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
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

// 1. Set protective HTTP security headers
app.use(helmet());

// 2. Restrict CORS to your frontend origin (allows localhost ports in dev or CLIENT_URL in prod)
const allowedOrigin = process.env.CLIENT_URL || /^http:\/\/localhost:\d+$/;
app.use(
    cors({
        origin: allowedOrigin,
        methods: ['GET', 'POST'],
    })
);

// 3. Cap JSON request body size to prevent oversized payload abuse
app.use(express.json({ limit: '10kb' }));

// 4. Rate-limit the chat endpoint (max 30 messages per minute per IP)
const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        reply: 'Hold your tongue a moment, traveler—even a king needs breath between questions.',
        matchedTopic: 'rate_limited',
    },
});

function loadResponses() {
    const raw = fs.readFileSync(responsesPath, 'utf-8');
    return JSON.parse(raw);
}

app.post('/api/chat', chatLimiter, (req, res) => {
    try {
        const { message, lastReply = '', memory = null } = req.body || {};

        // Reject missing, non-string, or blank messages
        if (typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ error: 'Message must be a non-empty string.' });
        }

        const cappedMessage = capMessage(message.trim());
        const safeLastReply = typeof lastReply === 'string' ? lastReply.slice(0, 1000) : '';
        const safeMemory = memory && typeof memory === 'object' && !Array.isArray(memory) ? memory : null;

        const knowledgeBase = loadResponses();
        const result = respond(cappedMessage, knowledgeBase, safeMemory, safeLastReply);

        if (result.unanswered) logUnanswered(cappedMessage);
        res.json(result);
    } catch (err) {
        console.error('Error processing chat message:', err.message);
        res.status(500).json({ error: 'Failed to process message.' });
    }
});

app.get('/api/timeline', (req, res) => {
    try {
        const data = loadResponses();
        res.json(data.timeline || []);
    } catch (err) {
        console.error('Error reading timeline:', err.message);
        res.status(500).json({ error: 'Failed to load timeline.' });
    }
});

// 5. Catch-all error handler so raw stack traces are never leaked
app.use((err, req, res, next) => {
    console.error('Unhandled server error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
    console.log(`Harald Hardrada server running on http://localhost:${PORT}`);
});