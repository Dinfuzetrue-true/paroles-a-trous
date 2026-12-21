import type { SongInput } from './api.ts'

/** Chanson traditionnelle, dans le domaine public. */
export const EXAMPLE: SongInput = {
  title: 'À la claire fontaine',
  artist: 'Traditionnel',
  youtubeId: null,
  timings: null,
  shift: 0,
  lyrics: `À la claire fontaine,
M'en allant promener,
J'ai trouvé l'eau si belle
Que je m'y suis baignée.

[Refrain]
Il y a longtemps que je t'aime,
Jamais je ne t'oublierai.

Sous les feuilles d'un chêne,
Je me suis fait sécher.
Sur la plus haute branche,
Un rossignol chantait.

[Refrain]
Il y a longtemps que je t'aime,
Jamais je ne t'oublierai.

Chante, rossignol, chante,
Toi qui as le cœur gai.
Tu as le cœur à rire,
Moi, je l'ai à pleurer.

[Refrain]
Il y a longtemps que je t'aime,
Jamais je ne t'oublierai.`,
}
