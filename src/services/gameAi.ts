import type { GeneratedGameSpec, MechanicId } from '../game/types';

const VALID_MECHANICS: MechanicId[] = [
  'classic_snake',
  'falling_letters',
  'drifting_letters',
  'orbit_letters',
  'magnet_letters',
  'pulse_grid',
];

const FALLBACK_GAMES: Array<Omit<GeneratedGameSpec, 'prompt'> & { promptBuilder: (theme: string) => string }> = [
  {
    title: 'Gravity Catch',
    mechanic: 'falling_letters',
    rules: 'Litery spadają w dół — łap je zanim uciekną z dolnej krawędzi.',
    accentColor: '#4cc9f0',
    promptBuilder: (theme) =>
      `Gra Gravity Catch: ${theme.slice(0, 45)}. Łap spadające symbole zanim spadną z planszy.`,
  },
  {
    title: 'Neon Drift',
    mechanic: 'drifting_letters',
    rules: 'Litery dryfują po planszy — śledź ruch i zbieraj właściwy znak.',
    accentColor: '#e94560',
    promptBuilder: (theme) =>
      `Gra Neon Drift: ${theme.slice(0, 45)}. Litery odbijają się od ścian neonowej siatki.`,
  },
  {
    title: 'Orbital Keys',
    mechanic: 'orbit_letters',
    rules: 'Litery krążą po orbicie — wymagany znak też się porusza.',
    accentColor: '#a855f7',
    promptBuilder: (theme) =>
      `Gra Orbital Keys: ${theme.slice(0, 45)}. Litery krążą po orbicie wokół centrum planszy.`,
  },
  {
    title: 'Magnet Worm',
    mechanic: 'magnet_letters',
    rules: 'Litery są przyciągane do głowy węża — uważaj na złe znaki!',
    accentColor: '#ffd700',
    promptBuilder: (theme) =>
      `Gra Magnet Worm: ${theme.slice(0, 45)}. Litery magnetycznie ciągnie do głowy węża.`,
  },
  {
    title: 'Pulse Grid',
    mechanic: 'pulse_grid',
    rules: 'Co kilka ticków litery skaczą — zapamiętaj pozycję celu.',
    accentColor: '#f97316',
    promptBuilder: (theme) =>
      `Gra Pulse Grid: ${theme.slice(0, 45)}. Litery teleportują się po pulsującej siatce.`,
  },
];

function pickMechanic(seed: string): MechanicId {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash + seed.charCodeAt(i) * (i + 1)) % VALID_MECHANICS.length;
  }
  const options = VALID_MECHANICS.filter((m) => m !== 'classic_snake');
  return options[hash % options.length];
}

function sanitizeSpec(raw: Partial<GeneratedGameSpec>): GeneratedGameSpec | null {
  if (!raw.title || !raw.prompt || !raw.rules) return null;
  const mechanic = VALID_MECHANICS.includes(raw.mechanic as MechanicId)
    ? (raw.mechanic as MechanicId)
    : 'falling_letters';
  return {
    title: raw.title.slice(0, 60),
    mechanic: mechanic === 'classic_snake' ? 'falling_letters' : mechanic,
    prompt: raw.prompt.slice(0, 180),
    rules: raw.rules.slice(0, 200),
    accentColor: raw.accentColor?.match(/^#[0-9a-fA-F]{6}$/) ? raw.accentColor : '#a855f7',
  };
}

export function fallbackGenerateGame(
  collectedPrefix: string,
  fullPrompt: string,
  gamesCreated: number,
): GeneratedGameSpec {
  const index = (collectedPrefix.length + gamesCreated) % FALLBACK_GAMES.length;
  const template = FALLBACK_GAMES[index];
  const theme = fullPrompt.slice(0, 60) || 'arcade adventure';

  return {
    title: template.title,
    mechanic: template.mechanic,
    prompt: template.promptBuilder(theme),
    rules: template.rules,
    accentColor: template.accentColor,
  };
}

export async function generateGameFromPrompt(
  collectedPrefix: string,
  fullPrompt: string,
  gamesCreated: number,
): Promise<GeneratedGameSpec> {
  try {
    const response = await fetch('/.netlify/functions/generate-game', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collectedPrefix, fullPrompt, gamesCreated }),
    });

    if (response.ok) {
      const data = (await response.json()) as Partial<GeneratedGameSpec>;
      const sanitized = sanitizeSpec(data);
      if (sanitized) return sanitized;
    }
  } catch {
    // Lokalnie bez Netlify — generator offline.
  }

  const offline = fallbackGenerateGame(collectedPrefix, fullPrompt, gamesCreated);
  const mechanic = pickMechanic(collectedPrefix + fullPrompt);
  if (gamesCreated % 2 === 0) {
    const alt = FALLBACK_GAMES.find((g) => g.mechanic === mechanic);
    if (alt) {
      return {
        ...offline,
        title: alt.title,
        mechanic: alt.mechanic,
        rules: alt.rules,
        accentColor: alt.accentColor,
        prompt: alt.promptBuilder(fullPrompt.slice(0, 60)),
      };
    }
  }
  return offline;
}
