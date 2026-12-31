import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  features = [
    {
      icon: '🎯',
      title: 'Strukturierte Lektionen',
      description: '30+ professionell gestaltete Lektionen, die dich vom Anfänger zum fortgeschrittenen Sprecher führen.'
    },
    {
      icon: '🎤',
      title: 'Native Aussprache',
      description: 'Lerne mit authentischen Audioaufnahmen von Muttersprachlern die richtige Aussprache.'
    },
    {
      icon: '📚',
      title: '500+ Vokabeln',
      description: 'Erweitere deinen Wortschatz mit praktischen, alltagsrelevanten Wörtern und Phrasen.'
    },
    {
      icon: '🏆',
      title: 'Fortschritts-Tracking',
      description: 'Verfolge deinen Lernfortschritt und bleib motiviert mit Streaks und Erfolgen.'
    },
    {
      icon: '⚡',
      title: 'Spaced Repetition',
      description: 'Effektive Lernmethode, die sicherstellt, dass du das Gelernte langfristig behältst.'
    },
    {
      icon: '🌍',
      title: 'Kultureller Kontext',
      description: 'Lerne nicht nur die Sprache, sondern auch die faszinierende Igbo-Kultur kennen.'
    }
  ];

  steps = [
    {
      number: '1',
      title: 'Kostenlos registrieren',
      description: 'Erstelle in wenigen Sekunden dein kostenloses Konto.'
    },
    {
      number: '2',
      title: 'Mit Basics starten',
      description: 'Beginne mit einfachen Begrüßungen und grundlegenden Phrasen.'
    },
    {
      number: '3',
      title: 'Täglich üben',
      description: 'Lerne jeden Tag 10-15 Minuten für beste Ergebnisse.'
    },
    {
      number: '4',
      title: 'Igbo meistern',
      description: 'Erreiche Sprachkompetenz und verbinde dich mit der Kultur.'
    }
  ];
}
