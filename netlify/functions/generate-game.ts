const VALID_MECHANICS = [
  'falling_letters',
  'drifting_letters',
  'orbit_letters',
  'magnet_letters',
  'pulse_grid',
];

type RequestBody = {
  collectedPrefix?: string;
  fullPrompt?: string;
  gamesCreated?: number;
};

function fallbackResponse(collectedPrefix: string, fullPrompt: string, gamesCreated: number) {
  const themes = ['neon', 'ocean', 'space', 'dungeon', 'cyber', 'forest'];
  const theme = themes[gamesCreated % themes.length];
  const mechanic = VALID_MECHANICS[(collectedPrefix.length + gamesCreated) % VALID_MECHANICS.length];

  return {
    title: `${theme[0].toUpperCase()}${theme.slice(1)} Quest`,
    mechanic,
    prompt: `Collect the ${theme} protocol: ${fullPrompt.slice(0, 50)} — phase ${gamesCreated + 1} active`,
    rules: 'Litery poruszają się inaczej niż w klasycznym trybie — zbieraj je w kolejności.',
    accentColor: '#a855f7',
  };
}

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  let body: RequestBody = {};
  try {
    body = (await req.json()) as RequestBody;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400 });
  }

  const collectedPrefix = body.collectedPrefix ?? '';
  const fullPrompt = body.fullPrompt ?? '';
  const gamesCreated = body.gamesCreated ?? 0;
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return new Response(JSON.stringify(fallbackResponse(collectedPrefix, fullPrompt, gamesCreated)), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const systemPrompt = `You design mini-games for a browser letter-collection snake game.
Return ONLY valid JSON with keys: title, mechanic, prompt, rules, accentColor.
mechanic must be one of: ${VALID_MECHANICS.join(', ')}.
prompt: 50-120 chars, English, the text player collects letter-by-letter on the right panel.
rules: one short sentence in Polish explaining how letter collection differs.
accentColor: hex color like #a855f7.
title: short creative game name.`;

  const userPrompt = `Meta prompt for new game: "${fullPrompt}"
Player already collected prefix: "${collectedPrefix}"
Games already created this session: ${gamesCreated}
Invent the next playable variant based on this creative brief.`;

  try {
    const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.9,
      }),
    });

    if (!aiResponse.ok) {
      throw new Error(`OpenAI error: ${aiResponse.status}`);
    }

    const payload = (await aiResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) throw new Error('Empty AI response');

    const parsed = JSON.parse(content) as Record<string, string>;
    if (!VALID_MECHANICS.includes(parsed.mechanic)) {
      parsed.mechanic = VALID_MECHANICS[gamesCreated % VALID_MECHANICS.length];
    }

    return new Response(JSON.stringify(parsed), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify(fallbackResponse(collectedPrefix, fullPrompt, gamesCreated)), {
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
