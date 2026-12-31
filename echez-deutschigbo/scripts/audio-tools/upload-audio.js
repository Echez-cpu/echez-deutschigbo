/**
 * Firebase Audio Upload Script
 * 
 * Uploads audio files from /recordings folder to Firebase Storage
 * and updates Firestore with download URLs
 * 
 * Usage: node upload-audio.js
 */

const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin
const serviceAccountPath = path.join(__dirname, '../../firebase-service-account.json');

if (!fs.existsSync(serviceAccountPath)) {
  console.error('❌ Error: firebase-service-account.json not found!');
  console.log('📝 To get it:');
  console.log('   1. Go to Firebase Console');
  console.log('   2. Project Settings → Service Accounts');
  console.log('   3. Generate new private key');
  console.log('   4. Save as firebase-service-account.json in project root');
  process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: `${serviceAccount.project_id}.appspot.com`
});

const bucket = admin.storage().bucket();
const db = admin.firestore();

/**
 * Upload audio files to Firebase Storage
 */
async function uploadAudioFiles() {
  console.log('🎤 Starting audio upload process...\n');
  
  const recordingsPath = path.join(__dirname, '../../recordings');
  const languages = ['german', 'igbo'];
  
  let totalUploaded = 0;
  const uploadedFiles = [];
  
  for (const lang of languages) {
    const langFolder = path.join(recordingsPath, lang);
    
    if (!fs.existsSync(langFolder)) {
      console.log(`⚠️  Folder not found: ${langFolder}`);
      continue;
    }
    
    const files = fs.readdirSync(langFolder).filter(f => 
      f.endsWith('.mp3') || f.endsWith('.m4a') || f.endsWith('.wav')
    );
    
    console.log(`📁 Found ${files.length} audio files in /${lang}`);
    
    for (const file of files) {
      try {
        const localPath = path.join(langFolder, file);
        const remotePath = `audio/vocabulary/${lang}/${file}`;
        
        console.log(`   Uploading ${file}...`);
        
        await bucket.upload(localPath, {
          destination: remotePath,
          metadata: {
            contentType: getContentType(file),
            metadata: {
              uploadedBy: 'Native Speaker',
              uploadedAt: new Date().toISOString(),
              language: lang
            }
          }
        });
        
        await bucket.file(remotePath).makePublic();
        
        const publicUrl = `https://storage.googleapis.com/${bucket.name}/${remotePath}`;
        const vocabId = file.split('-').slice(0, 2).join('-');
        
        uploadedFiles.push({
          vocabId,
          language: lang,
          url: publicUrl,
          filename: file
        });
        
        console.log(`   ✅ Uploaded: ${file}`);
        totalUploaded++;
        
      } catch (error) {
        console.error(`   ❌ Failed to upload ${file}:`, error.message);
      }
    }
    
    console.log('');
  }
  
  console.log(`\n🎉 Successfully uploaded ${totalUploaded} audio files!\n`);
  
  return uploadedFiles;
}

/**
 * Update Firestore vocabulary records with audio URLs
 */
async function updateVocabularyRecords(uploadedFiles) {
  console.log('💾 Updating Firestore vocabulary records...\n');
  
  // Group by vocab ID
  const vocabMap = new Map();
  
  uploadedFiles.forEach(file => {
    if (!vocabMap.has(file.vocabId)) {
      vocabMap.set(file.vocabId, {});
    }
    
    const langKey = file.language === 'german' ? 'audioUrlGerman' : 'audioUrlIgbo';
    vocabMap.get(file.vocabId)[langKey] = file.url;
  });
  
  let updatedCount = 0;
  
  for (const [vocabId, audioUrls] of vocabMap.entries()) {
    try {
      const docRef = db.collection('vocabulary').doc(vocabId);
      
      await docRef.update({
        ...audioUrls,
        hasNativeAudio: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      console.log(`   ✅ Updated ${vocabId}:`, Object.keys(audioUrls).join(', '));
      updatedCount++;
      
    } catch (error) {
      console.log(`   ⚠️  ${vocabId} not found in Firestore (will be added during import)`);
    }
  }
  
  console.log(`\n✅ Updated ${updatedCount} vocabulary records in Firestore\n`);
}

/**
 * Get content type based on file extension
 */
function getContentType(filename) {
  const ext = path.extname(filename).toLowerCase();
  const contentTypes = {
    '.mp3': 'audio/mpeg',
    '.m4a': 'audio/mp4',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg'
  };
  return contentTypes[ext] || 'audio/mpeg';
}

/**
 * Main execution
 */
async function main() {
  try {
    console.log('╔════════════════════════════════════════╗');
    console.log('║   🎤 Audio Upload Tool                  ║');
    console.log('╚════════════════════════════════════════╝\n');
    
    const uploadedFiles = await uploadAudioFiles();
    
    if (uploadedFiles.length === 0) {
      console.log('⚠️  No audio files found to upload.');
      console.log('📝 Place your audio files in:');
      console.log('   - /recordings/german/vocab-XXX-de.mp3');
      console.log('   - /recordings/igbo/vocab-XXX-ig.mp3');
      process.exit(0);
    }
    
    await updateVocabularyRecords(uploadedFiles);
    
    console.log('╔════════════════════════════════════════╗');
    console.log('║          ✅ UPLOAD COMPLETE!            ║');
    console.log('╚════════════════════════════════════════╝\n');
    
    console.log('📊 Summary:');
    console.log(`   - Files uploaded: ${uploadedFiles.length}`);
    console.log(`   - Vocabulary IDs: ${new Set(uploadedFiles.map(f => f.vocabId)).size}`);
    console.log('\n💡 Next: Test audio in the app\n');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Run the script
main();

