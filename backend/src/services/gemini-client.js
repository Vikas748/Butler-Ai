const { GEMINI_API_KEY, GEMINI_MODEL } = require('../config/serverConfig');

const buildPrompt = (rawMessage, knownRooms, hintedRoomNumber) => {
    const roomList = knownRooms.join(', ');
    const hintText = hintedRoomNumber ? `Room selected by user: ${hintedRoomNumber}.` : 'No room was pre-selected.';

    return `You are a hotel housekeeping assistant. Convert the guest message into structured housekeeping actions.
Valid hotel room numbers: ${roomList}.
${hintText}

Rules:
1. Only pick a roomNumber from the valid room list if it is clearly stated in the message or pre-selected. Never guess a room number.
2. Only extract tasks and room notes explicitly supported by the guest message. Never invent items.
3. If the message is ambiguous, gibberish, contradicts itself, or lacks a valid room number, set "needsReview" to true and explain why in "reviewReason".
4. Keep task titles short and actionable (e.g. "Deliver extra towels"). Use taskType "guest_request" or "maintenance" (for broken/repair items).
5. Put instructions like "skip cleaning today" or "do not disturb" into "roomNote".

Return ONLY valid JSON matching this schema:
{
  "roomNumber": string | null,
  "needsReview": boolean,
  "reviewReason": string | null,
  "roomNote": string | null,
  "tasks": [
    { "title": string, "taskType": "guest_request" | "maintenance" }
  ]
}

Guest message: """${rawMessage}"""`;
};

const parseGuestRequestWithGemini = async ({ rawMessage, knownRooms, hintedRoomNumber }) => {
    const apiKey = process.env.GEMINI_API_KEY || GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || GEMINI_MODEL || 'gemini-3.1-flash-lite';

    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not configured');
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [
                {
                    parts: [{ text: buildPrompt(rawMessage, knownRooms, hintedRoomNumber) }]
                }
            ],
            generationConfig: {
                temperature: 0.1,
                responseMimeType: 'application/json'
            }
        }),
        signal: AbortSignal.timeout(12000)
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Gemini API failed (${response.status}): ${errorBody.slice(0, 160)}`);
    }

    const payload = await response.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
        throw new Error('Gemini returned an empty response');
    }

    try {
        return JSON.parse(rawText);
    } catch {
        throw new Error('Gemini returned invalid JSON');
    }
};

module.exports = { parseGuestRequestWithGemini };
