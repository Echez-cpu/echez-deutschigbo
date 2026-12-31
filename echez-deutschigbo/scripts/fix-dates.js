const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '../frontend/src/app/core/services/expanded-vocabulary.data.ts');
let content = fs.readFileSync(file, 'utf-8');

// Replace date strings with Date objects
content = content.replace(/"createdAt": "([^"]+)"/g, 'createdAt: new Date("$1")');
content = content.replace(/"updatedAt": "([^"]+)"/g, 'updatedAt: new Date("$1")');

fs.writeFileSync(file, content);
console.log('✅ Fixed date fields in expanded-vocabulary.data.ts');
