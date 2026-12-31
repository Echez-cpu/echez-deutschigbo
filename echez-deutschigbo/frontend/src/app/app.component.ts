import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/components/header/header.component';
import { ToastComponent } from './shared/components/toast/toast.component';
import { DailyGoalMigrationService } from './core/services/daily-goal-migration.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, ToastComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'DeutschIgbo';
  private migrationService = inject(DailyGoalMigrationService);

  async ngOnInit() {
    // Run one-time migration from localStorage to Firestore
    await this.migrationService.migrateFromLocalStorage();
  }
}

