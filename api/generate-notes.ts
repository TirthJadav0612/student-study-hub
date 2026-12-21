declare const process: { env: Record<string, string | undefined> };

type VercelRequest = { method?: string; headers: Record<string, string | string[] | undefined>; body?: any };
type VercelResponse = { status: (code: number) => VercelResponse; json: (body: unknown) => void };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST to generate PDF notes.' });
  try {
    const authHeader = req.headers.authorization;
    const accessToken = typeof authHeader === 'string' ? authHeader.replace(/^Bearer\s+/i, '').trim() : '';
    if (!accessToken) return res.status(401).json({ error: 'Please sign in again, then retry.' });

    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) return res.status(500).json({ error: 'Studyspace authentication is not configured on the server.' });

    const userCheck = await fetch(supabaseUrl + '/auth/v1/user', {
      headers: { apikey: supabaseKey, Authorization: 'Bearer ' + accessToken },
    });
    if (!userCheck.ok) {
      const detail = await userCheck.text();
      console.error('Supabase session verification failed:', userCheck.status, detail.slice(0, 500));
      return res.status(401).json({ error: 'Your session could not be verified. Please sign in again.' });
    }

    const pages = Array.isArray(req.body?.pages) ? req.body.pages : [];
    const title = typeof req.body?.title === 'string' ? req.body.title.slice(0, 180) : 'Study material';
    if (!pages.length || pages.length > 12) return res.status(400).json({ error: 'Send between 1 and 12 PDF pages per batch.' });
    const pageText = pages.map((p: any, i: number) => {
      const text = typeof p?.text === 'string' ? p.text.trim() : '';
      const page = Number(p?.page) || i + 1;
      return text ? '[PDF PAGE ' + page + ']\n' + text : '';
    }).filter(Boolean).join('\n\n');
    if (pageText.length < 100) return res.status(400).json({ error: 'This batch has no readable text. It may contain scanned pages.' });
    if (pageText.length > 60000) return res.status(413).json({ error: 'This batch is too large. Please retry with a smaller batch.' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(503).json({ error: 'Studyspace AI setup is not finished yet. The administrator needs to add the free Gemini API key in Vercel.' });

    const prompt = `Create detailed, accurate, exam-ready study notes from this part of the PDF.
Document title: ${title}

Instructions:
- Teach the subject clearly from the basics; assume the student may be a beginner.
- Preserve all important concepts, definitions, explanations, formulas, steps, examples, classifications, journal entries, calculations, and exceptions found in the source.
- Organize with meaningful headings and subheadings. Explain technical terms in simple language.
- For formulas, define every symbol and include a short worked example when supported by the source.
- For accounting or finance content, preserve debit/credit logic, workings, tables, and examples accurately.
- Include key points and likely exam-relevant details, but do not invent facts or add unsupported syllabus content.
- Ignore front matter, teacher names, acknowledgements, copyright notices, page headers/footers, and unrelated administrative text.
- If a concept continues across pages, connect the explanation naturally.
- Do not create flashcards, quizzes, image prompts, or questions about names in the PDF.
- Use Markdown headings, bullet points, numbered steps, and tables where helpful.
- If the supplied pages contain no meaningful study content, say so plainly.

PDF text:
${pageText}`;

    const aiResponse = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 7000 },
      }),
    });
    if (!aiResponse.ok) {
      const detail = await aiResponse.text();
      console.error('Gemini API error:', aiResponse.status, detail.slice(0, 1000));
      if (aiResponse.status === 401 || aiResponse.status === 403) return res.status(503).json({ error: 'The Gemini API key is invalid or this Google AI Studio project is not eligible for free API access.' });
      if (aiResponse.status === 429) return res.status(429).json({ error: 'The free AI usage limit has been reached. Please wait and try again later.' });
      return res.status(502).json({ error: 'The AI could not process this PDF batch. Please retry.' });
    }
    const result = await aiResponse.json();
    const notes = result?.candidates?.[0]?.content?.parts?.map((part: any) => typeof part.text === 'string' ? part.text : '').join('');
    if (typeof notes !== 'string' || notes.trim().length < 40) return res.status(502).json({ error: 'The AI returned incomplete notes for this batch. Please retry.' });
    return res.status(200).json({ notes: notes.trim() });
  } catch (error) {
    console.error('PDF notes generation failed:', error);
    return res.status(500).json({ error: 'Something went wrong while generating notes. Please retry with a text-based PDF.' });
  }
}