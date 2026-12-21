import { normalize } from './holes.ts'

/** Mots-outils français et anglais, sans accents, qu'il serait trop vague de deviner seuls. */
const SMALL_WORDS = new Set(`
  un une des le la les l du de d au aux a
  je j tu il elle on nous vous ils elles me m te t se s moi toi lui leur leurs eux y en
  mon ma mes ton ta tes son sa ses notre nos votre vos
  ce c cet cette ces ca cela ceci
  qui que qu quoi dont ou quand comme comment si ni et or mais donc car puis
  dans par pour sur sous avec sans vers chez entre
  ne n pas plus tres trop bien tout tous toute toutes
  est es suis sont ai as ont
  oh ah eh he hey ooh yeah na
  the an of to in at for with and but so if as is are am be it its i you he she we they
  my your his her our their him them us this that do not no
`.trim().split(/\s+/))

/** « l'eau » ou « dis-moi » ne sont pas de petits mots ; « qu'il » et « m'y » en sont. */
export function isSmallWord(token: string): boolean {
  return token.split(/['’\-‑]/).map(normalize).filter(Boolean).every((part) => SMALL_WORDS.has(part))
}
