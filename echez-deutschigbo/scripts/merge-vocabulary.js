const fs = require('fs');
const path = require('path');

const outputFile = path.join(__dirname, '../data/output/vocabulary-data.ts');
const content = fs.readFileSync(outputFile, 'utf-8');

// Extract the JSON array
const match = content.match(/EXPANDED_VOCABULARY_DATA = (\[[\s\S]+\]);/);
if (!match) {
  console.error('Could not parse vocabulary data');
  process.exit(1);
}

const vocabularyArray = JSON.parse(match[1]);

// Add IDs starting from vocab-021
let idCounter = 21;
const withIds = vocabularyArray.map(item => ({
  id: `vocab-${String(idCounter++).padStart(3, '0')}`,
  ...item,
  createdAt: new Date(item.createdAt),
  updatedAt: new Date(item.updatedAt)
}));

// Generate TypeScript file
const tsContent = `import { Vocabulary } from '../models';

// Expanded vocabulary data (auto-generated)
export const EXPANDED_VOCABULARY: Vocabulary[] = ${JSON.stringify(withIds, null, 2).replace(/"createdAt":"([^"]+)"/g, 'createdAt: new Date("$1")').replace(/"updatedAt":"([^"]+)"/g, 'updatedAt: new Date("$1")')};
`;

const expandedFile = path.join(__dirname, '../frontend/src/app/core/services/expanded-vocabulary.data.ts');
fs.writeFileSync(expandedFile, tsContent);

console.log(`✅ Created ${expandedFile}`);
console.log(`📊 Total vocabulary items: ${withIds.length}`);
