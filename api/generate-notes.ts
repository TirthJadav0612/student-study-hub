declare const process: { env: Record<string, string | undefined> };

import { getVercelOidcToken } from '@vercel/oidc';

type VercelRequest = { method?: string; headers: Record<string, string | string[] | undefined>; body?: any };
type VercelResponse = { status: (code: number) => VercelResponse; json: (body: unknown) => void };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST to generate PDF notes.' });
  try {
    const authHeader = req.headers.authorization;
    const accessToken = typeof authHeader === 'string' ? authHeader.replace(/^Bearer\\s+/i, '') : '';
    if (!accessToken) return res.status(401).json({ error: 'Please sign in again, then retry.' });

    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) return res.status(500).json({ error: 'Studyspace authentication is not configured on the server.' });
    const userCheck = await fetch(supabaseUrl + '/auth/v1/user', {
      headers: { apikey: supabaseKey, Authorization: 'Bearer ' + accessToken },
    });
    if (!userCheck.ok) return res.status(401).json({ error: 'Your session could not be verified. Please sign in again.' });

    const pages = Array.isArray(req.body?.pages) ? req.body.pages : [];
    const title = typeof req.body?.title === 'string' ? req.body.title.slice(0, 180) : 'Study material';
    if (!pages.length || pages.length > 12) return res.status(400).json({ error: 'Send between 1 and 12 PDF pages per batch.' });
    const pageText = pages.map((p: any, i: number) => {
      const text = typeof p?.text === 'string' ? p.text.trim() : '';
      const page = Number(p?.page) || i + 1;
      return text ? '[PDF PAGE ' + page + ']\\n' + text : '';
    }).filter(Boolean).join('\\n\\n');
    if (pageText.length < 100) return res.status(400).json({ error: 'This batch has no readable text. It may contain scanned pages.' });
    if (pageText.length > 60000) return res.status(413).json({ error: 'This batch is too large. Please retry with a smaller batch.' });

    let gatewayToken = '';
    try { gatewayToken = await getVercelOidcToken(); }
    catch (error) { console.error('Could not obtain Vercel OIDC token:', error); }
    if (!gatewayToken) return res.status(503).json({ error: 'The AI service is not available for Studyspace right now.' });

    const prompt = `You are an expert university lecturer and academic note-maker. Create detailed, complete study notes from ONLY the supplied PDF text. This is one consecutive batch from a larger PDF, so preserve the section's meaning and do not pretend it is the whole document.

PDF TITLE: ${title}

SOURCE PAGES:
${pageText}

Requirements:
- Write comprehensive, exam-ready notes, not a short summary.
- Preserve all meaningful concepts, definitions, explanations, classifications, steps, formulas, assumptions, journal entries, worked examples, exceptions, comparisons and important details found in these pages.
- Organize with clear Markdown headings and subheadings.
- Explain difficult ideas in simple student-friendly language without losing technical accuracy.
- Retain formulas and numerical examples accurately; show calculation steps when present.
- Use tables for comparisons or classifications when they improve clarity.
- Include key terms and their definitions.
- Ignore cover pages, teacher/author names, acknowledgements, copyright notices, page headers/footers and administrative material.
- Do not invent information or fill gaps from general knowledge. If the source is unclear, say so.
- Include source page references in headings or relevant paragraphs, e.g. (PDF pages 12–14).
- Do not add flashcards, quizzes, viva questions, images, or decorative filler.
- Return Markdown notes only, no JSON and no preamble.`;

    const aiResponse = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + gatewayToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'alibaba/qwen-3-32b',
        temperature: 0.2,
        max_tokens: 7000,
        messages: [
          { role: 'system', content: 'Produce accurate, detailed Markdown study notes. Never invent source material.' },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!aiResponse.ok) {
      const detail = await aiResponse.text();
      console.error('AI Gateway error:', aiResponse.status, detail.slice(0, 1000));
      if (aiResponse.status === 401 || aiResponse.status === 403) return res.status(503).json({ error: 'The AI provider is refusing requests because its free access is not activated. No notes were generated.' });
      if (aiResponse.status === 402) return res.status(402).json({ error: 'The AI provider has no available free credits right now.' });
      return res.status(502).json({ error: 'The AI could not process this PDF batch. Please retry.' });
    }
    const result = await aiResponse.json();
    const notes = result?.choices?.[0]?.message?.content;
    if (typeof notes !== 'string' || notes.trim().length < 40) return res.status(502).json({ error: 'The AI returned incomplete notes for this batch. Please retry.' });
    return res.status(200).json({ notes: notes.trim() });
  } catch (error) {
    console.error('PDF notes generation failed:', error);
    return res.status(500).json({ error: 'Something went wrong while generating notes. Please retry with a text-based PDF.' });
  }
}
