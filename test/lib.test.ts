import test from 'node:test'
import assert from 'node:assert/strict'
import { parseLyrics, parseYoutubeId } from '../src/lib/lyrics.ts'
import { grade, makeHoles, normalize } from '../src/lib/holes.ts'
import { isSmallWord } from '../src/lib/smallWords.ts'
import { activeLine, revealTime } from '../src/lib/karaoke.ts'
import { EXAMPLE } from '../src/lib/example.ts'

const joined = (segments: ReturnType<typeof makeHoles>[number]) =>
  segments.map((s) => (s.type === 'text' ? s.text : s.answer)).join('')

test('texte simple : ignore lignes vides et sections', () => {
  assert.deepEqual(parseLyrics('[Refrain]\nBonjour  toi\n\n♪\n(oh oh)\n'), {
    lines: ['Bonjour toi', '(oh oh)'], times: null,
  })
})

test('LRC : temps, répétitions, offset et métadonnées', () => {
  const r = parseLyrics('[ti:Test]\n[offset:500]\n[00:10.50][01:00.00]Refrain\n[00:20.00]<00:20.10>Couplet\n[00:30.00]')
  assert.deepEqual(r, { lines: ['Refrain', 'Couplet', 'Refrain'], times: [10, 19.5, 59.5] })
})

test('LRC partiel : garde toutes les lignes, sans synchronisation', () => {
  assert.deepEqual(parseLyrics('[00:10.00]Un\nDeux'), { lines: ['Un', 'Deux'], times: null })
})

test('liens YouTube', () => {
  const id = 'abcdefghi_-'
  for (const url of [id, `https://www.youtube.com/watch?v=${id}&t=3`, `youtu.be/${id}?si=x`,
    `https://m.youtube.com/shorts/${id}`, `https://music.youtube.com/watch?v=${id}`]) {
    assert.equal(parseYoutubeId(url), id, url)
  }
  assert.equal(parseYoutubeId(`https://evil.com/watch?v=${id}`), null)
  assert.equal(parseYoutubeId('bonjour'), null)
})

test('les trous conservent le texte et respectent la taille', () => {
  const { lines } = parseLyrics(EXAMPLE.lyrics)
  for (let size = 1; size <= 8; size++) {
    for (const density of [0.15, 0.3, 0.5]) {
      for (let run = 0; run < 30; run++) {
        const holes = makeHoles(lines, { size, density })
        assert.equal(holes.length, lines.length)
        holes.forEach((segments, i) => {
          assert.equal(joined(segments), lines[i])
          for (const s of segments) if (s.type === 'hole') {
            const words = s.answer.split(' ')
            assert.ok(words.length >= Math.min(size, lines[i].split(' ').length))
            assert.ok(!words.every(isSmallWord), `petit mot seul : ${s.answer}`)
          }
        })
        for (let i = 0; i < holes.length; i += 3) {
          assert.ok(holes.slice(i, i + 3).flat().some((s) => s.type === 'hole'))
        }
      }
    }
  }
})

test('la ponctuation reste hors du trou', () => {
  const [line] = makeHoles(['« Chante ! »'], { size: 1, density: 0.3 })
  assert.deepEqual(line.map((s) => (s.type === 'text' ? s.text : '_')), ['« ', '_', ' ! »'])
})

test('correction tolérante', () => {
  assert.equal(normalize('L’Œuvre, déjà'), 'loeuvredeja')
  assert.ok(grade("j'ai trouvé", 'J ai trouve').every((w) => w.ok))
  assert.deepEqual(grade('un deux trois', 'un trois').map((w) => w.ok), [true, false, true])
  assert.deepEqual(grade('un deux', '').map((w) => w.ok), [false, false])
})

test('karaoké', () => {
  const times = [5, 10, 60]
  assert.equal(activeLine(times, 0), -1)
  assert.equal(activeLine(times, 10), 1)
  assert.equal(activeLine(times, 99), 2)
  assert.equal(revealTime(times, 0, 'a b c d e f g h i j'), 10)
  assert.equal(revealTime(times, 1, 'court'), 14)
})

test('petits mots : reconnus, et cachés seulement avec un voisin', () => {
  for (const w of ['si', 'un', 'le', 'elle', 'or', 'ou', 'Où', 'À', "qu'il", 'm’y', "j'ai"]) assert.ok(isSmallWord(w), w)
  for (const w of ["l'eau", 'belle', 'dis-moi', "t'aime"]) assert.ok(!isSmallWord(w), w)

  const answers = new Set<string>()
  for (let run = 0; run < 300; run++) {
    for (const s of makeHoles(['si belle et'], { size: 1, density: 0.15 })[0]) if (s.type === 'hole') answers.add(s.answer)
  }
  assert.deepEqual([...answers].sort(), ['belle', 'belle et', 'si belle'])
})
