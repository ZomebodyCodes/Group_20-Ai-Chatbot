const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function sendChatMessage(message) {
    const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
    });

    if (!response.ok) {
        throw new Error(`Chat request failed (${response.status})`);
    }

    return response.json();
}

export async function fetchTimeline() {
    const response = await fetch(`${API_BASE}/api/timeline`);

    if (!response.ok) {
        throw new Error(`Timeline request failed (${response.status})`);
    }

    return response.json();
}