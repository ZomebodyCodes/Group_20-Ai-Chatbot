const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

/**
 * Sends one visitor message to the server and returns Harald's reply.
 * @param {string} message - What the visitor typed or tapped.
 * @param {string} [lastReply=''] - Harald's previous reply, so he doesn't repeat it.
 * @param {object|null} [memory=null] - The conversation memory from localStorage.
 * @returns {Promise<object>} The server's reply object (reply, matchedTopic, mood, memory...).
 * @throws {Error} If the server cannot be reached or returns an error other than 429.
 */
export async function sendChatMessage(message, lastReply = '', memory = null) {
    const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, lastReply, memory }),
    });

    // Rate limit hit: the server still sends an in-character reply, so show it
    if (response.status === 429) {
        return response.json();
    }

    if (!response.ok) {
        throw new Error(`Chat request failed (${response.status})`);
    }

    return response.json();
}

/**
 * Loads the timeline events for the Timeline page.
 * @returns {Promise<object[]>} Events with year, location, title, summary, promptQuestion and topics.
 * @throws {Error} If the server cannot be reached or returns an error.
 */
export async function fetchTimeline() {
    const response = await fetch(`${API_BASE}/api/timeline`);

    if (!response.ok) {
        throw new Error(`Timeline request failed (${response.status})`);
    }

    return response.json();
}