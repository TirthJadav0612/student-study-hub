declare const process: { env: Record<string, string | undefined> };

import { getVercelOidcToken } from '@vercel/oidc';

type Flashcard = { front: string; back: string; topic?: string; page?: number };
type VercelRequest = { method?: string; headers: Record<string, string | string[] | undefined>; body?: any };
type VercelResponse = { status: (code: number) => VercelResponse; json: (body: unknown) => void };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST for flashcard generation.' });

  try {
    const authHeader = req.headers.authorization;
    const accessToken = typeof authHeader === 'string' ? authHeader.replace(/^Bearer\s+/i, '') : '';
    if (!accessToken) return res.status(401).json({ error: 'Please sign in again, then retry.' });
    let gatewayToken = '';
    try {
      gatewayToken = await getVercelOidcToken();
    } catch (oidcError) {
      console.error('Could not obtain Vercel OIDC token:', oidcError);
    }
    if (!gatewayToken) return res.status(503).json({ error: 'Vercel AI authentication is unavailable. Please retry after the deployment finishes.' });

    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !supabaseKey) return res.status(500).json({ error: 'Studyspace authentication is not configured on the server.' });

    const userCheck = await fetch(supabaseUrl + '/auth/v1/user', {
      headers: { apikey: supabaseKey, Authorization: 'Bearer ' + accessToken },
    });
    if (!userCheck.ok) return res.status(401).json({ error: 'Your session could not be verified. Please sign in again.' });

    const pages = Array.isArray(req.body?.pages) ? req.body.pages : [];
    const title = typeof req.body?.title === 'string' ? req.body.title.slice(0, 180) : 'Study chapter';
    if (!pages.length) return res.status(400).json({ error: 'No readable chapter text was received.' });
    const pageText = pages
      .slice(0, 60)
      .map((p: any, i: number) => {
        const text = typeof p?.text === 'string' ? p.text.trim() : '';
        return text ? '[PDF PAGE ' + (Number(p?.page) || i + 1) + ']\n' + text : '';
      })
      .filter(Boolean)
      .join('\n\n');
    if (pageText.length < 300) return res.status(400).json({ error: 'There is not enough readable chapter text. This may be a scanned PDF.' });
    if (pageText.length > 85000) return res.status(413).json({ error: 'This chapter is very large. Please upload the chapter PDF separately or split it into two parts.' });

    const prompt = `You are an expert university-level tutor and exam-focused flashcard author.
Create a high-quality study deck from the supplied PDF chapter. The PDF may begin with a cover, university name, author/teacher name, acknowledgements, copyright, contents, learning objectives, or introductory pages. Those are NOT study content.

STRICT CONTENT RULES:
- Ignore teacher names, author names, lecturer details, university details, publisher details, copyright, acknowledgements, forewords, prefaces, page headers/footers, table of contents, and generic instructions.
- Do not ask questions about who wrote or taught the chapter, or ask the learner to explain the teacher's name.
- Identify the actual chapter title and its subject matter from the content.
- Cover the real educational material across the supplied pages, including later pages. Do not focus only on the opening pages.
- Extract examinable concepts: definitions, principles, classifications, steps, journal/accounting treatments, formulas, assumptions, differences, examples, and cause/effect relationships.
- Create one focused question per card. Answers must be accurate, clear, useful for revision, and based ONLY on the source text. Do not invent facts.
- Prefer conceptual questions and application questions over copying sentences verbatim.
- Avoid duplicate or near-duplicate cards. Spread cards across the chapter's major topics.
- If the PDF contains worked examples or numerical methods, include a few useful method/application cards, but do not invent numerical data.
- Return 18 to 30 cards depending on how much genuine study content exists. Never pad the deck with irrelevant material.
- Keep question concise (ideally under 18 words) and answer concise but complete (usually 1–4 sentences).
- Also return 5 to 8 viva questions that test understanding, not biographical or administrative details.
- If a page is mostly administrative or introductory, skip it. If the entire file contains no actual learning content, return an empty cards array and explain that.

Return ONLY valid JSON in this exact shape:
{"chapterTitle":"...","cards":[{"front":"...","back":"...","topic":"...","page":3}],"viva":["..."],"coverageNote":"short note on topics covered"}.

PDF TITLE: ${title}

CHAPTER TEXT:
${pageText}`;

    const aiResponse = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + gatewayToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'alibaba/qwen-3-32b',
        temperature: 0.2,
        max_tokens: 6500,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'Return only valid JSON. Follow the study-content filtering rules exactly.' },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!aiResponse.ok) {
      const detail = await aiResponse.text();
      console.error('AI Gateway error:', aiResponse.status, detail.slice(0, 1000));
      if (aiResponse.status === 401 || aiResponse.status === 403) return res.status(503).json({ error: 'AI Gateway authentication is not enabled yet for Studyspace.' });
      if (aiResponse.status === 402) return res.status(402).json({ error: 'AI credits are unavailable. Check the AI Gateway billing and credits in Vercel.' });
      return res.status(502).json({ error: 'The AI could not generate this deck right now. Please try again.' });
    }

    const result = await aiResponse.json();
    const raw = result?.choices?.[0]?.message?.content;
    if (typeof raw !== 'string') return res.status(502).json({ error: 'The AI returned an empty response. Please retry.' });
    const parsed = JSON.parse(raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
    const cards: Flashcard[] = Array.isArray(parsed.cards)
      ? parsed.cards
          .filter((c: any) => typeof c?.front === 'string' && typeof c?.back === 'string')
          .map((c: any) => ({ front: c.front.trim(), back: c.back.trim(), topic: typeof c.topic === 'string' ? c.topic.trim() : '', page: Number.isFinite(Number(c.page)) ? Number(c.page) : undefined }))
          .filter((c: Flashcard) => c.front.length > 0 && c.back.length > 0 && c.front.length <= 240 && c.back.length <= 1200)
          .slice(0, 30)
      : [];
    const viva = Array.isArray(parsed.viva) ? parsed.viva.filter((q: unknown) => typeof q === 'string' && q.trim()).slice(0, 8) : [];
    return res.status(200).json({
      chapterTitle: typeof parsed.chapterTitle === 'string' ? parsed.chapterTitle : title,
      cards,
      viva,
      coverageNote: typeof parsed.coverageNote === 'string' ? parsed.coverageNote : '',
    });
  } catch (error) {
    console.error('Flashcard generation failed:', error);
    return res.status(500).json({ error: 'Something went wrong while generating flashcards. Please retry with a text-based PDF.' });
  }
}
