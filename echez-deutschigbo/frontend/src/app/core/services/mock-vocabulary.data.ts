import { Vocabulary } from '../models';
import { EXPANDED_VOCABULARY } from './expanded-vocabulary.data';

export const MOCK_VOCABULARY: Vocabulary[] = [
  // Greetings
  {
    id: 'vocab-001',
    german: 'Hallo',
    igbo: 'Kedu',
    pronunciation: 'keh-doo',
    exampleGerman: 'Hallo, wie geht es dir?',
    exampleIgbo: 'Kedu, kedu ka ị mere?',
    difficulty: 'beginner',
    category: 'greetings',
    tags: ['greeting', 'basic'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-002',
    german: 'Guten Morgen',
    igbo: 'Ụtụtụ ọma',
    pronunciation: 'oo-too-too oh-mah',
    exampleGerman: 'Guten Morgen, ich hoffe du hast gut geschlafen.',
    exampleIgbo: 'Ụtụtụ ọma, a na m atụ anya na ị rahụrụ ụra nke ọma.',
    difficulty: 'beginner',
    category: 'greetings',
    tags: ['greeting', 'morning'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-003',
    german: 'Auf Wiedersehen',
    igbo: 'Ka ọ dị',
    pronunciation: 'kah oh dee',
    exampleGerman: 'Auf Wiedersehen, bis morgen!',
    exampleIgbo: 'Ka ọ dị, ruo echi!',
    difficulty: 'beginner',
    category: 'greetings',
    tags: ['greeting', 'goodbye'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-004',
    german: 'Danke',
    igbo: 'Daalụ',
    pronunciation: 'dah-loo',
    exampleGerman: 'Danke für deine Hilfe!',
    exampleIgbo: 'Daalụ maka enyemaka gị!',
    difficulty: 'beginner',
    category: 'common-phrases',
    tags: ['gratitude', 'polite'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-005',
    german: 'Bitte',
    igbo: 'Biko',
    pronunciation: 'bee-koh',
    exampleGerman: 'Bitte, komm herein.',
    exampleIgbo: 'Biko, bata.',
    difficulty: 'beginner',
    category: 'common-phrases',
    tags: ['polite', 'request'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-006',
    german: 'Mutter',
    igbo: 'Nne',
    pronunciation: 'n-neh',
    exampleGerman: 'Meine Mutter ist sehr freundlich.',
    exampleIgbo: 'Nne m nwere obiọma dị ukwuu.',
    difficulty: 'beginner',
    category: 'family',
    tags: ['family', 'parent'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-007',
    german: 'Vater',
    igbo: 'Nna',
    pronunciation: 'n-nah',
    exampleGerman: 'Mein Vater arbeitet viel.',
    exampleIgbo: 'Nna m na-arụ ọrụ ọtụtụ.',
    difficulty: 'beginner',
    category: 'family',
    tags: ['family', 'parent'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-008',
    german: 'Kind',
    igbo: 'Nwa',
    pronunciation: 'n-wah',
    exampleGerman: 'Das Kind spielt im Garten.',
    exampleIgbo: 'Nwata ahụ na-egwu egwu n\'ogige ahụ.',
    difficulty: 'beginner',
    category: 'family',
    tags: ['family', 'child'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-009',
    german: 'Bruder',
    igbo: 'Nwanne nwoke',
    pronunciation: 'n-wah-neh n-woh-keh',
    exampleGerman: 'Mein Bruder studiert Medizin.',
    exampleIgbo: 'Nwanne m nwoke na-amụ ọgwụ.',
    difficulty: 'intermediate',
    category: 'family',
    tags: ['family', 'sibling'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-010',
    german: 'Schwester',
    igbo: 'Nwanne nwanyị',
    pronunciation: 'n-wah-neh n-wahn-yee',
    exampleGerman: 'Meine Schwester ist Lehrerin.',
    exampleIgbo: 'Nwanne m nwanyị bụ onye nkuzi.',
    difficulty: 'intermediate',
    category: 'family',
    tags: ['family', 'sibling'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-011',
    german: 'Eins',
    igbo: 'Otu',
    pronunciation: 'oh-too',
    exampleGerman: 'Ich habe eins Buch.',
    exampleIgbo: 'Enwere m otu akwụkwọ.',
    difficulty: 'beginner',
    category: 'numbers',
    tags: ['number', 'counting'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-012',
    german: 'Zwei',
    igbo: 'Abụọ',
    pronunciation: 'ah-boo-oh',
    exampleGerman: 'Zwei Äpfel bitte.',
    exampleIgbo: 'Apụl abụọ biko.',
    difficulty: 'beginner',
    category: 'numbers',
    tags: ['number', 'counting'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-013',
    german: 'Drei',
    igbo: 'Atọ',
    pronunciation: 'ah-toh',
    exampleGerman: 'Ich habe drei Geschwister.',
    exampleIgbo: 'Enwere m ụmụnne atọ.',
    difficulty: 'beginner',
    category: 'numbers',
    tags: ['number', 'counting'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-014',
    german: 'Vier',
    igbo: 'Anọ',
    pronunciation: 'ah-noh',
    exampleGerman: 'Vier Tage in der Woche.',
    exampleIgbo: 'Ụbọchị anọ n\'izu.',
    difficulty: 'beginner',
    category: 'numbers',
    tags: ['number', 'counting'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-015',
    german: 'Fünf',
    igbo: 'Ise',
    pronunciation: 'ee-seh',
    exampleGerman: 'Fünf Finger an einer Hand.',
    exampleIgbo: 'Mkpịsị aka ise n\'otu aka.',
    difficulty: 'beginner',
    category: 'numbers',
    tags: ['number', 'counting'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-016',
    german: 'Ja',
    igbo: 'Ee',
    pronunciation: 'eh-eh',
    exampleGerman: 'Ja, das stimmt.',
    exampleIgbo: 'Ee, ọ bụ eziokwu.',
    difficulty: 'beginner',
    category: 'common-phrases',
    tags: ['affirmation', 'response'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-017',
    german: 'Nein',
    igbo: 'Mba',
    pronunciation: 'm-bah',
    exampleGerman: 'Nein, das ist falsch.',
    exampleIgbo: 'Mba, ọ bụghị eziokwu.',
    difficulty: 'beginner',
    category: 'common-phrases',
    tags: ['negation', 'response'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-018',
    german: 'Entschuldigung',
    igbo: 'Ndo',
    pronunciation: 'n-doh',
    exampleGerman: 'Entschuldigung, ich habe einen Fehler gemacht.',
    exampleIgbo: 'Ndo, emere m njehie.',
    difficulty: 'intermediate',
    category: 'common-phrases',
    tags: ['apology', 'polite'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-019',
    german: 'Wie heißt du?',
    igbo: 'Kedu aha gị?',
    pronunciation: 'keh-doo ah-hah gee',
    exampleGerman: 'Hallo! Wie heißt du?',
    exampleIgbo: 'Kedu! Kedu aha gị?',
    difficulty: 'intermediate',
    category: 'common-phrases',
    tags: ['introduction', 'question'],
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'vocab-020',
    german: 'Ich liebe dich',
    igbo: 'A hụrụ m gị n\'anya',
    pronunciation: 'ah hoo-roo m gee n-ahn-yah',
    exampleGerman: 'Ich liebe dich sehr.',
    exampleIgbo: 'A hụrụ m gị n\'anya nke ukwuu.',
    difficulty: 'advanced',
    category: 'common-phrases',
    tags: ['emotion', 'love'],
    createdAt: new Date('2024-01-01')
  },
  // Expanded vocabulary (79 additional items)
  ...EXPANDED_VOCABULARY
];

export function getVocabularyByDifficulty(difficulty: string): Vocabulary[] {
  return MOCK_VOCABULARY.filter(v => v.difficulty === difficulty);
}

export function getVocabularyByCategory(category: string): Vocabulary[] {
  return MOCK_VOCABULARY.filter(v => v.category === category);
}

export function getRandomVocabulary(count: number): Vocabulary[] {
  const shuffled = [...MOCK_VOCABULARY].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
