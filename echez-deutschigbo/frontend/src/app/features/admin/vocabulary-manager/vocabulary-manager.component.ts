import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Vocabulary, DifficultyLevel, VocabularyCategory } from '../../../core/models';
import { VocabularyService } from '../../../core/services/vocabulary.service';
import { Firestore, collection, addDoc, updateDoc, deleteDoc, doc } from '@angular/fire/firestore';

@Component({
  selector: 'app-vocabulary-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './vocabulary-manager.component.html',
  styleUrl: './vocabulary-manager.component.css'
})
export class VocabularyManagerComponent implements OnInit {
  private vocabularyService = inject(VocabularyService);
  private firestore = inject(Firestore);

  vocabularyList = signal<Vocabulary[]>([]);
  isLoading = signal(false);
  successMessage = signal('');
  errorMessage = signal('');
  showAddForm = signal(false);
  editingId = signal<string | null>(null);
  
  german = '';
  igbo = '';
  pronunciation = '';
  exampleGerman = '';
  exampleIgbo = '';
  difficulty: DifficultyLevel = 'beginner';
  category: VocabularyCategory = 'common-phrases';
  audioUrl = '';
  tags = '';

  difficulties: DifficultyLevel[] = ['beginner', 'intermediate', 'advanced'];
  categories: VocabularyCategory[] = [
    'greetings', 'family', 'numbers', 'colors', 'food',
    'common-phrases', 'verbs', 'adjectives', 'time', 'places'
  ];

  ngOnInit(): void {
    this.loadVocabulary();
  }

  loadVocabulary(): void {
    this.isLoading.set(true);
    this.vocabularyService.getAllVocabulary().subscribe({
      next: (vocab) => {
        this.vocabularyList.set(vocab);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Failed to load vocabulary');
        this.isLoading.set(false);
      }
    });
  }

  toggleAddForm(): void {
    this.showAddForm.update(v => !v);
    if (this.showAddForm()) {
      this.resetForm();
    }
  }

  resetForm(): void {
    this.german = '';
    this.igbo = '';
    this.pronunciation = '';
    this.exampleGerman = '';
    this.exampleIgbo = '';
    this.difficulty = 'beginner';
    this.category = 'common-phrases';
    this.audioUrl = '';
    this.tags = '';
    this.editingId.set(null);
  }

  async saveVocabulary(): Promise<void> {
    if (!this.german || !this.igbo || !this.pronunciation) {
      this.errorMessage.set('German, Igbo, and pronunciation required');
      return;
    }

    const vocabData: any = {
      german: this.german.trim(),
      igbo: this.igbo.trim(),
      pronunciation: this.pronunciation.trim(),
      difficulty: this.difficulty,
      category: this.category,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    if (this.exampleGerman) vocabData.exampleGerman = this.exampleGerman.trim();
    if (this.exampleIgbo) vocabData.exampleIgbo = this.exampleIgbo.trim();
    if (this.audioUrl) vocabData.audioUrl = this.audioUrl.trim();
    if (this.tags) vocabData.tags = this.tags.split(',').map(t => t.trim());

    try {
      if (this.editingId()) {
        await updateDoc(doc(this.firestore, `vocabulary/${this.editingId()}`), vocabData);
        this.successMessage.set('Vocabulary updated!');
      } else {
        await addDoc(collection(this.firestore, 'vocabulary'), vocabData);
        this.successMessage.set('Vocabulary added!');
      }
      
      this.resetForm();
      this.showAddForm.set(false);
      setTimeout(() => {
        this.successMessage.set('');
        this.loadVocabulary();
      }, 2000);
    } catch (error) {
      this.errorMessage.set('Failed to save vocabulary');
      console.error(error);
    }
  }

  editVocabulary(vocab: Vocabulary): void {
    this.editingId.set(vocab.id);
    this.german = vocab.german;
    this.igbo = vocab.igbo;
    this.pronunciation = vocab.pronunciation;
    this.exampleGerman = vocab.exampleGerman || '';
    this.exampleIgbo = vocab.exampleIgbo || '';
    this.difficulty = vocab.difficulty;
    this.category = vocab.category || 'common-phrases';
    this.audioUrl = vocab.audioUrl || '';
    this.tags = vocab.tags?.join(', ') || '';
    this.showAddForm.set(true);
  }

  async deleteVocabulary(id: string): Promise<void> {
    if (!confirm('Delete this vocabulary item?')) return;
    
    try {
      await deleteDoc(doc(this.firestore, `vocabulary/${id}`));
      this.successMessage.set('Vocabulary deleted!');
      setTimeout(() => {
        this.successMessage.set('');
        this.loadVocabulary();
      }, 2000);
    } catch (error) {
      this.errorMessage.set('Failed to delete vocabulary');
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const csv = e.target?.result as string;
      this.parseCSV(csv);
    };
    reader.readAsText(file);
  }

  async parseCSV(csv: string): Promise<void> {
    const lines = csv.split('\n');
    let importedCount = 0;
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      if (values.length < 3) continue;
      
      const vocabData: any = {
        german: values[0],
        igbo: values[1],
        pronunciation: values[2],
        difficulty: (values[5] as DifficultyLevel) || 'beginner',
        category: (values[6] as VocabularyCategory) || 'common-phrases',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      if (values[3]) vocabData.exampleGerman = values[3];
      if (values[4]) vocabData.exampleIgbo = values[4];
      if (values[7]) vocabData.audioUrl = values[7];
      if (values[8]) vocabData.tags = values[8].split(';');

      try {
        await addDoc(collection(this.firestore, 'vocabulary'), vocabData);
        importedCount++;
      } catch (error) {
        console.error('Import error:', error);
      }
    }

    this.successMessage.set(`Imported ${importedCount} items!`);
    setTimeout(() => {
      this.successMessage.set('');
      this.loadVocabulary();
    }, 3000);
  }

  downloadCSVTemplate(): void {
    const template = `German,Igbo,Pronunciation,ExampleGerman,ExampleIgbo,Difficulty,Category,AudioUrl,Tags
Hallo,Kedu,keh-doo,Example sentence,Example translation,beginner,greetings,,greeting;basic`;

    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vocabulary-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  getCategoryLabel(category: string): string {
    return category.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
}
