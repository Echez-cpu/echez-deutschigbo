import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Vocabulary } from '../models';

/**
 * Audio Provider Interface - for swappable audio sources
 */
export interface AudioProvider {
  play(text: string, language: string): Promise<void>;
  isSupported(): boolean;
}

/**
 * Browser Web Speech API TTS Provider (Free, built-in)
 */
export class WebSpeechTTSProvider implements AudioProvider {
  private synth = window.speechSynthesis;

  isSupported(): boolean {
    return 'speechSynthesis' in window;
  }

  async play(text: string, language: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.isSupported()) {
        reject(new Error('Speech synthesis not supported'));
        return;
      }

      // Cancel any ongoing speech
      this.synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Map language codes
      utterance.lang = language === 'de' ? 'de-DE' : 
                       language === 'ig' ? 'en-NG' :  // Igbo fallback to Nigerian English
                       'en-US';
      
      utterance.rate = 0.9;  // Slightly slower for learning
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onend = () => resolve();
      utterance.onerror = (error) => reject(error);

      this.synth.speak(utterance);
    });
  }

  cancel(): void {
    this.synth.cancel();
  }
}

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private currentAudio: HTMLAudioElement | null = null;
  private isPlayingSubject = new BehaviorSubject<boolean>(false);
  private currentUrlSubject = new BehaviorSubject<string | null>(null);
  private ttsProvider: WebSpeechTTSProvider;

  isPlaying$: Observable<boolean> = this.isPlayingSubject.asObservable();
  currentUrl$: Observable<string | null> = this.currentUrlSubject.asObservable();

  constructor() {
    this.ttsProvider = new WebSpeechTTSProvider();
  }

  /**
   * Play vocabulary audio (smart selection: file or TTS)
   */
  async playVocabulary(vocabulary: Vocabulary, language: 'german' | 'igbo' = 'igbo'): Promise<void> {
    try {
      // Priority 1: Use audio file if available
      if (vocabulary.audioUrl) {
        await this.play(vocabulary.audioUrl);
        return;
      }

      // Priority 2: Use TTS
      const text = language === 'german' ? vocabulary.german : vocabulary.igbo;
      const langCode = language === 'german' ? 'de' : 'ig';
      await this.playTextToSpeech(text, langCode);
    } catch (error) {
      console.error('Failed to play vocabulary audio:', error);
      throw error;
    }
  }

  /**
   * Play text using Text-to-Speech
   */
  async playTextToSpeech(text: string, language: string): Promise<void> {
    try {
      this.stop(); // Stop any current audio
      this.isPlayingSubject.next(true);
      await this.ttsProvider.play(text, language);
      this.isPlayingSubject.next(false);
    } catch (error) {
      this.isPlayingSubject.next(false);
      console.error('TTS playback failed:', error);
      throw error;
    }
  }

  /**
   * Play audio from URL
   */
  async play(audioUrl: string): Promise<void> {
    try {
      // Stop current audio if playing
      this.stop();

      // Create new audio element
      this.currentAudio = new Audio(audioUrl);
      this.currentUrlSubject.next(audioUrl);

      // Set up event listeners
      this.currentAudio.addEventListener('ended', () => {
        this.isPlayingSubject.next(false);
        this.currentUrlSubject.next(null);
      });

      this.currentAudio.addEventListener('error', (error) => {
        console.error('Audio playback error:', error);
        this.isPlayingSubject.next(false);
        this.currentUrlSubject.next(null);
      });

      // Play audio
      await this.currentAudio.play();
      this.isPlayingSubject.next(true);
    } catch (error) {
      console.error('Failed to play audio:', error);
      this.isPlayingSubject.next(false);
      throw error;
    }
  }

  /**
   * Pause current audio
   */
  pause(): void {
    if (this.currentAudio && !this.currentAudio.paused) {
      this.currentAudio.pause();
      this.isPlayingSubject.next(false);
    }
  }

  /**
   * Resume paused audio
   */
  async resume(): Promise<void> {
    if (this.currentAudio && this.currentAudio.paused) {
      try {
        await this.currentAudio.play();
        this.isPlayingSubject.next(true);
      } catch (error) {
        console.error('Failed to resume audio:', error);
        throw error;
      }
    }
  }

  /**
   * Stop and reset audio
   */
  stop(): void {
    // Stop audio file playback
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
      this.currentUrlSubject.next(null);
    }
    
    // Stop TTS
    this.ttsProvider.cancel();
    
    this.isPlayingSubject.next(false);
  }

  /**
   * Check if audio is currently playing
   */
  isPlaying(): boolean {
    return this.isPlayingSubject.value;
  }

  /**
   * Get current playing URL
   */
  getCurrentUrl(): string | null {
    return this.currentUrlSubject.value;
  }

  /**
   * Set playback speed (0.5x - 2.0x)
   */
  setPlaybackRate(rate: number): void {
    if (this.currentAudio) {
      this.currentAudio.playbackRate = Math.max(0.5, Math.min(2.0, rate));
    }
  }

  /**
   * Set volume (0.0 - 1.0)
   */
  setVolume(volume: number): void {
    if (this.currentAudio) {
      this.currentAudio.volume = Math.max(0, Math.min(1, volume));
    }
  }

  /**
   * Preload audio for smoother playback
   */
  async preload(audioUrl: string): Promise<void> {
    try {
      const audio = new Audio(audioUrl);
      audio.preload = 'auto';
      await audio.load();
    } catch (error) {
      console.error('Failed to preload audio:', error);
    }
  }

  /**
   * Cleanup on service destroy
   */
  ngOnDestroy(): void {
    this.stop();
  }
}
