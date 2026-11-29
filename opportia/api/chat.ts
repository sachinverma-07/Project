import OpenAI from 'openai';

declare const process: { env: Record<string, string | undefined> };

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

interface OpportunityContextItem {
  title: string;
  organization?: string;
  category?: string;
  deadline?: string | null;
}

interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: Record<string, unknown>) => void;
  setHeader: (name: string, value: string) => void;
}

const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;
const ipRequests = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipRequests.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX) {
    ipRequests.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipRequests.set(ip, timestamps);
  return false;
}

function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      error: 'Too many requests. Please wait a minute before sending more messages.',
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return res.status(500).json({
      error: 'Chatbot is not configured on the server. Add OPENAI_API_KEY in Vercel environment variables.',
    });
  }

  const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as {
    messages?: unknown;
    opportunities?: unknown;
  };

  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
    return res.status(400).json({ error: 'messages array is required.' });
  }

  if (body.messages.length > 20) {
    return res.status(400).json({ error: 'Maximum 20 messages allowed per request.' });
  }

  const validatedMessages: ChatMessageInput[] = [];
  for (const m of body.messages) {
    if (!m || typeof m !== 'object') {
      return res.status(400).json({ error: 'Invalid message format.' });
    }
    const role = (m as { role?: unknown }).role;
    const content = (m as { content?: unknown }).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') {
      return res.status(400).json({ error: 'Each message must have role ("user"|"assistant") and string content.' });
    }
    if (content.length > 2000) {
      return res.status(400).json({ error: 'Each message must be 2000 characters or fewer.' });
    }
    validatedMessages.push({ role, content: content.trim() });
  }

  const oppList = Array.isArray(body.opportunities)
    ? (body.opportunities as OpportunityContextItem[]).slice(0, 25)
    : [];

  const oppContextText =
    oppList.length > 0
      ? oppList
          .map(
            (o) =>
              `- ${String(o.title).slice(0, 120)}${
                o.deadline ? ` (Deadline: ${String(o.deadline).slice(0, 40)})` : ' (Rolling / check portal)'
              }`
          )
          .join('\n')
      : 'No opportunity titles supplied.';

  const systemPrompt = `You are OPPORTIA's helpful student opportunity assistant.
OPPORTIA is a student opportunity platform covering scholarships, internships, fellowships, competitions, and grants.
You help students with eligibility guidance, required documents, deadlines, application steps, and navigating OPPORTIA (/explore, /eligibility, /applications, /deadlines, /documents, /profile).
You understand both English and Hinglish naturally.

Important rules:
- The opportunity list below is sample data, not verified live data. Always remind students to verify final deadlines and rules on official portals.
- Never claim access to live student profiles or a verified live database.

Opportunity context (sample data, not verified live data):
${oppContextText}`;

  try {
    const client = new OpenAI({ apiKey: apiKey.trim() });
    const response = await client.responses.create({
      model: 'gpt-4o-mini',
      instructions: systemPrompt,
      input: validatedMessages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const reply = response.output_text?.trim();
    if (!reply) {
      return res.status(500).json({ error: 'Empty response from AI model. Please retry.' });
    }

    return res.status(200).json({ reply });
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status;
    if (status === 401) {
      return res.status(401).json({
        error: 'OpenAI API key is invalid or unauthorized. Please check OPENAI_API_KEY.',
      });
    }
    if (status === 429) {
      return res.status(429).json({
        error: 'OpenAI rate limit reached. Please wait a moment and retry.',
      });
    }
    return res.status(500).json({
      error: 'Unable to reach AI service right now. Please try again.',
    });
  }
}
