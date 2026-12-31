#!/usr/bin/env node

/**
 * Vocabulary CSV Import Script
 * 
 * Converts CSV vocabulary to Angular TypeScript data
 * Usage: node scripts/import-vocabulary.js <csv-file-path>
 */

const fs = require('fs');
const path = require('path');

function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim());
  
  // Skip header row
  const headers = lines[0].split(',').map(h => h.trim());
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length < 3) continue;
    
    const vocab = {
      german: values[0] || '',
      igbo: values[1] || '',
      pronunciation: values[2] || '',
      exampleGerman: values[3] || undefined,
      exampleIgbo: values[4] || undefined,
      difficulty: values[5] || 'beginner',
      category: values[6] || 'common-phrases',
      tags: values[7] ? values[7].split(';').map(t => t.trim()) : [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Remove undefined values
    Object.keys(vocab).forEach(key => 
      vocab[key] === undefined && delete vocab[key]
    );
    
    data.push(vocab);
  }
  
  return data;
}

function parseCSVLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  values.push(current.trim());
  return values;
}

function generateFirebaseImportJSON(vocabularyData) {
  const firebaseData = {};
  
  vocabularyData.forEach((vocab, index) => {
    const id = `vocab-${Date.now()}-${index}`;
    firebaseData[id] = vocab;
  });
  
  return firebaseData;
}

function generateAngularServiceData(vocabularyData) {
  return `// Auto-generated vocabulary data
// Generated: ${new Date().toISOString()}

export const EXPANDED_VOCABULARY_DATA = ${JSON.stringify(vocabularyData, null, 2)};
`;
}

// Main execution
const csvFilePath = process.argv[2] || path.join(__dirname, '../data/vocabulary-expansion-80.csv');

console.log('📚 Vocabulary Import Tool');
console.log('========================\n');
console.log(`Reading: ${csvFilePath}\n`);

const vocabularyData = parseCSV(csvFilePath);

console.log(`✅ Parsed ${vocabularyData.length} vocabulary items\n`);

// Generate outputs
const firebaseJSON = generateFirebaseImportJSON(vocabularyData);
const angularData = generateAngularServiceData(vocabularyData);

// Save outputs
const outputDir = path.join(__dirname, '../data/output');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

fs.writeFileSync(
  path.join(outputDir, 'firebase-import.json'),
  JSON.stringify(firebaseJSON, null, 2)
);

fs.writeFileSync(
  path.join(outputDir, 'vocabulary-data.ts'),
  angularData
);

console.log('📦 Generated Files:');
console.log(`   - ${path.join(outputDir, 'firebase-import.json')}`);
console.log(`   - ${path.join(outputDir, 'vocabulary-data.ts')}`);
console.log('\n✨ Import complete!\n');
console.log('Next Steps:');
console.log('1. Import firebase-import.json to Firestore (Firebase Console)');
console.log('2. Or add vocabulary-data.ts to your mock data service');
console.log('3. Run your Angular app to see 100+ vocabulary items!\n');
