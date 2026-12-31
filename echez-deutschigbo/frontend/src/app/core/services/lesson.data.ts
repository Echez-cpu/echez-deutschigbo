import { Lesson, Unit } from '../models';

export const LEARNING_UNITS: Unit[] = [
  {
    id: 'unit-001',
    title: 'Unit 1: Getting Started',
    description: 'Master the basics of German-Igbo greetings and numbers',
    order: 1,
    lessonIds: ['lesson-001', 'lesson-002', 'lesson-003'],
    difficulty: 'beginner',
    icon: '🎯',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'unit-002',
    title: 'Unit 2: Personal Life',
    description: 'Learn about family, colors, and food',
    order: 2,
    lessonIds: ['lesson-004', 'lesson-005', 'lesson-006'],
    difficulty: 'beginner',
    icon: '👨‍👩‍👧‍👦',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'unit-003',
    title: 'Unit 3: Daily Actions',
    description: 'Common verbs, time expressions, and places',
    order: 2,
    lessonIds: ['lesson-007', 'lesson-008'],
    difficulty: 'beginner',
    icon: '🏃',
    createdAt: new Date('2024-01-01')
  }
];

export const LESSONS: Lesson[] = [
  {
    id: 'lesson-001',
    title: 'Basic Greetings',
    description: 'Learn essential German-Igbo greetings',
    order: 1,
    unitId: 'unit-001',
    difficulty: 'beginner',
    vocabularyIds: ['vocab-001', 'vocab-002', 'vocab-003', 'vocab-004', 'vocab-005', 'vocab-021', 'vocab-022', 'vocab-023', 'vocab-024', 'vocab-025'],
    estimatedTime: 15,
    icon: '👋',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'lesson-002',
    title: 'Numbers 1-10',
    description: 'Count from one to ten in German and Igbo',
    order: 2,
    unitId: 'unit-001',
    difficulty: 'beginner',
    vocabularyIds: ['vocab-011', 'vocab-012', 'vocab-013', 'vocab-014', 'vocab-015', 'vocab-035', 'vocab-036', 'vocab-037', 'vocab-038', 'vocab-039'],
    prerequisites: ['lesson-001'],
    estimatedTime: 15,
    icon: '🔢',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'lesson-003',
    title: 'Common Phrases',
    description: 'Essential phrases for basic communication',
    order: 3,
    unitId: 'unit-001',
    difficulty: 'beginner',
    vocabularyIds: ['vocab-016', 'vocab-017', 'vocab-018', 'vocab-019', 'vocab-034'],
    prerequisites: ['lesson-002'],
    estimatedTime: 10,
    icon: '💬',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'lesson-004',
    title: 'Family Members',
    description: 'Words for family and relationships',
    order: 4,
    unitId: 'unit-002',
    difficulty: 'beginner',
    vocabularyIds: ['vocab-006', 'vocab-007', 'vocab-008', 'vocab-009', 'vocab-010', 'vocab-026', 'vocab-027', 'vocab-028', 'vocab-029', 'vocab-030', 'vocab-031', 'vocab-032', 'vocab-033'],
    prerequisites: ['lesson-003'],
    estimatedTime: 20,
    icon: '👨‍👩‍👧‍👦',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'lesson-005',
    title: 'Colors',
    description: 'Learn the colors in German and Igbo',
    order: 5,
    unitId: 'unit-002',
    difficulty: 'beginner',
    vocabularyIds: ['vocab-041', 'vocab-042', 'vocab-043', 'vocab-044', 'vocab-045', 'vocab-046', 'vocab-047', 'vocab-048'],
    prerequisites: ['lesson-004'],
    estimatedTime: 15,
    icon: '🎨',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'lesson-006',
    title: 'Food & Drinks',
    description: 'Essential vocabulary for meals and dining',
    order: 6,
    unitId: 'unit-002',
    difficulty: 'beginner',
    vocabularyIds: ['vocab-049', 'vocab-050', 'vocab-051', 'vocab-052', 'vocab-053', 'vocab-054', 'vocab-055', 'vocab-056', 'vocab-057', 'vocab-058', 'vocab-059', 'vocab-060', 'vocab-061', 'vocab-062'],
    prerequisites: ['lesson-005'],
    estimatedTime: 20,
    icon: '🍽️',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'lesson-007',
    title: 'Common Verbs',
    description: 'Essential action words for everyday activities',
    order: 7,
    unitId: 'unit-003',
    difficulty: 'beginner',
    vocabularyIds: ['vocab-064', 'vocab-065', 'vocab-066', 'vocab-067', 'vocab-068', 'vocab-069', 'vocab-070', 'vocab-071', 'vocab-072', 'vocab-073', 'vocab-074', 'vocab-075', 'vocab-076'],
    prerequisites: ['lesson-006'],
    estimatedTime: 20,
    icon: '🏃',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'lesson-008',
    title: 'Time & Places',
    description: 'Express time and talk about locations',
    order: 8,
    unitId: 'unit-003',
    difficulty: 'beginner',
    vocabularyIds: ['vocab-091', 'vocab-092', 'vocab-093', 'vocab-094', 'vocab-095', 'vocab-063'],
    prerequisites: ['lesson-007'],
    estimatedTime: 15,
    icon: '⏰',
    createdAt: new Date('2024-01-01')
  }
];

export function getUnitLessons(unitId: string): Lesson[] {
  return LESSONS.filter(lesson => lesson.unitId === unitId).sort((a, b) => a.order - b.order);
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return LESSONS.find(lesson => lesson.id === lessonId);
}

export function getUnitById(unitId: string): Unit | undefined {
  return LEARNING_UNITS.find(unit => unit.id === unitId);
}

export function getNextLesson(currentLessonId: string): Lesson | undefined {
  const currentLesson = getLessonById(currentLessonId);
  if (!currentLesson) return undefined;
  return LESSONS.find(lesson => lesson.order === currentLesson.order + 1);
}
