import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  Storage, 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from '@angular/fire/storage';
import {
  Firestore,
  collection,
  getDocs,
  doc,
  updateDoc
} from '@angular/fire/firestore';

interface VocabularyWord {
  id: string;
  german: string;
  igbo: string;
  audioUrlGerman?: string;
  audioUrlIgbo?: string;
  hasNativeAudio?: boolean;
}

@Component({
  selector: 'app-audio-recorder',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './audio-recorder.component.html',
  styleUrls: ['./audio-recorder.component.scss']
})
export class AudioRecorderComponent implements OnInit, OnDestroy {
  vocabularyWords: VocabularyWord[] = [];
  currentIndex = 0;
  currentWord?: VocabularyWord;
  
  recording = false;
  currentLanguage: 'de' | 'ig' = 'de';
  recordingTime = 0;
  private recordingInterval?: any;
  
  private mediaRecorder?: MediaRecorder;
  private audioChunks: Blob[] = [];
  audioBlob?: Blob;
  audioUrl?: string;
  
  uploading = false;
  uploadProgress = 0;
  
  totalRecorded = 0;
  germanRecorded = 0;
  igboRecorded = 0;

  constructor(
    private storage: Storage,
    private firestore: Firestore
  ) {}

  async ngOnInit() {
    await this.loadVocabulary();
  }

  ngOnDestroy() {
    this.stopRecording();
    if (this.audioUrl) {
      URL.revokeObjectURL(this.audioUrl);
    }
  }

  async loadVocabulary() {
    try {
      const vocabRef = collection(this.firestore, 'vocabulary');
      const snapshot = await getDocs(vocabRef);
      
      this.vocabularyWords = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as VocabularyWord));

      this.vocabularyWords.sort((a, b) => a.id.localeCompare(b.id));
      
      if (this.vocabularyWords.length > 0) {
        this.currentWord = this.vocabularyWords[0];
      }
      
      this.calculateStats();
      
    } catch (error) {
      console.error('Error loading vocabulary:', error);
      alert('Failed to load vocabulary');
    }
  }

  calculateStats() {
    this.germanRecorded = this.vocabularyWords.filter(w => w.audioUrlGerman).length;
    this.igboRecorded = this.vocabularyWords.filter(w => w.audioUrlIgbo).length;
    this.totalRecorded = new Set([
      ...this.vocabularyWords.filter(w => w.audioUrlGerman).map(w => w.id),
      ...this.vocabularyWords.filter(w => w.audioUrlIgbo).map(w => w.id)
    ]).size;
  }

  previousWord() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.currentWord = this.vocabularyWords[this.currentIndex];
      this.clearRecording();
    }
  }

  nextWord() {
    if (this.currentIndex < this.vocabularyWords.length - 1) {
      this.currentIndex++;
      this.currentWord = this.vocabularyWords[this.currentIndex];
      this.clearRecording();
    }
  }

  goToWord(index: number) {
    this.currentIndex = index;
    this.currentWord = this.vocabularyWords[index];
    this.clearRecording();
  }

  async startRecording(language: 'de' | 'ig') {
    try {
      this.currentLanguage = language;
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm'
      });
      
      this.audioChunks = [];
      
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };
      
      this.mediaRecorder.onstop = () => {
        this.audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        this.audioUrl = URL.createObjectURL(this.audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };
      
      this.mediaRecorder.start();
      this.recording = true;
      this.recordingTime = 0;
      
      this.recordingInterval = setInterval(() => {
        this.recordingTime++;
      }, 1000);
      
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Failed to access microphone');
    }
  }

  stopRecording() {
    if (this.mediaRecorder && this.recording) {
      this.mediaRecorder.stop();
      this.recording = false;
      
      if (this.recordingInterval) {
        clearInterval(this.recordingInterval);
      }
    }
  }

  playRecording() {
    if (this.audioUrl) {
      const audio = new Audio(this.audioUrl);
      audio.play();
    }
  }

  clearRecording() {
    if (this.audioUrl) {
      URL.revokeObjectURL(this.audioUrl);
    }
    this.audioBlob = undefined;
    this.audioUrl = undefined;
    this.recordingTime = 0;
  }

  async saveRecording() {
    if (!this.audioBlob || !this.currentWord) return;
    
    try {
      this.uploading = true;
      this.uploadProgress = 0;
      
      const filename = `${this.currentWord.id}-${this.currentLanguage}.webm`;
      const storagePath = `audio/vocabulary/${this.currentLanguage === 'de' ? 'german' : 'igbo'}/${filename}`;
      
      const storageRef = ref(this.storage, storagePath);
      
      await uploadBytes(storageRef, this.audioBlob);
      this.uploadProgress = 50;
      
      const downloadUrl = await getDownloadURL(storageRef);
      this.uploadProgress = 75;
      
      const field = this.currentLanguage === 'de' ? 'audioUrlGerman' : 'audioUrlIgbo';
      const vocabDocRef = doc(this.firestore, 'vocabulary', this.currentWord.id);
      
      await updateDoc(vocabDocRef, {
        [field]: downloadUrl,
        hasNativeAudio: true,
        updatedAt: new Date()
      });
      
      if (this.currentWord) {
        if (this.currentLanguage === 'de') {
          this.currentWord.audioUrlGerman = downloadUrl;
        } else {
          this.currentWord.audioUrlIgbo = downloadUrl;
        }
        this.currentWord.hasNativeAudio = true;
      }
      
      this.uploadProgress = 100;
      this.calculateStats();
      
      alert('✅ Audio saved!');
      
      this.clearRecording();
      this.uploading = false;
      
      setTimeout(() => {
        this.nextWord();
      }, 500);
      
    } catch (error) {
      console.error('Error saving recording:', error);
      alert('Failed to save recording');
      this.uploading = false;
    }
  }

  playExistingAudio(language: 'de' | 'ig') {
    const url = language === 'de' 
      ? this.currentWord?.audioUrlGerman 
      : this.currentWord?.audioUrlIgbo;
    
    if (url) {
      const audio = new Audio(url);
      audio.play();
    }
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
