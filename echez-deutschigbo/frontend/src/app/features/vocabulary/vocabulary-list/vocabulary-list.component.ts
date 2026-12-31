import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Vocabulary, DifficultyLevel, VocabularyCategory } from '../../../core/models';
import { VocabularyService } from '../../../core/services/vocabulary.service';
import { AudioService } from '../../../core/services/audio.service';

@Component({
  selector: 'app-vocabulary-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './vocabulary-list.component.html',
  styleUrl: './vocabulary-list.component.css'
})
export class VocabularyListComponent implements OnInit {
  private vocabularyService = inject(VocabularyService);
  private audioService = inject(AudioService);
  private router = inject(Router);

  allVocabulary = signal<Vocabulary[]>([]);
  filteredVocabulary = signal<Vocabulary[]>([]);
  selectedDifficulty = signal<DifficultyLevel | 'all'>('all');
  selectedCategory = signal<VocabularyCategory | 'all'>('all');
  searchQuery = signal('');
  isLoading = signal(true);

  difficulties: (DifficultyLevel | 'all')[] = ['all', 'beginner', 'intermediate', 'advanced'];
  categories: (VocabularyCategory | 'all')[] = [
    'all', 'greetings', 'family', 'numbers', 'colors', 'food', 
    'common-phrases', 'verbs', 'adjectives', 'time', 'places'
  ];

  ngOnInit(): void {
    this.loadVocabulary();
  }

  private loadVocabulary(): void {
    this.isLoading.set(true);
    this.vocabularyService.getAllVocabulary().subscribe({
      next: (vocab) => {
        this.allVocabulary.set(vocab);
        this.filteredVocabulary.set(vocab);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to load vocabulary:', error);
        this.isLoading.set(false);
      }
    });
  }

  onFilterChange(): void {
    let filtered = this.allVocabulary();

    // Filter by difficulty
    const difficulty = this.selectedDifficulty();
    if (difficulty !== 'all') {
      filtered = filtered.filter(v => v.difficulty === difficulty);
    }

    // Filter by category
    const category = this.selectedCategory();
    if (category !== 'all') {
      filtered = filtered.filter(v => v.category === category);
    }

    // Filter by search query
    const query = this.searchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(v =>
        v.german.toLowerCase().includes(query) ||
        v.igbo.toLowerCase().includes(query) ||
        v.pronunciation.toLowerCase().includes(query)
      );
    }

    this.filteredVocabulary.set(filtered);
  }

  onSearch(query: string): void {
    this.searchQuery.set(query);
    this.onFilterChange();
  }

  async playAudio(vocab: Vocabulary, language: 'german' | 'igbo' = 'igbo'): Promise<void> {
    try {
      await this.audioService.playVocabulary(vocab, language);
    } catch (error) {
      console.error('Audio playback failed:', error);
    }
  }

  startFlashcardSession(count: number = 10): void {
    this.router.navigate(['/flashcards'], {
      queryParams: {
        count,
        difficulty: this.selectedDifficulty() !== 'all' ? this.selectedDifficulty() : undefined
      }
    });
  }

  getDifficultyColor(difficulty: DifficultyLevel): string {
    switch (difficulty) {
      case 'beginner': return '#10B981';
      case 'intermediate': return '#F59E0B';
      case 'advanced': return '#EF4444';
    }
  }

  getDifficultyLabel(level: string): string {
    if (level === 'all') return 'Alle';
    return level.charAt(0).toUpperCase() + level.slice(1);
  }

  getCategoryLabel(category: string): string {
    if (category === 'all') return 'Alle';
    return category.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
}
