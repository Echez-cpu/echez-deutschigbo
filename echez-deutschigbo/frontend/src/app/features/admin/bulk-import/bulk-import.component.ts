import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-bulk-import',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="max-width: 1200px; margin: 0 auto; padding: 2rem;">
      <h1>📥 Bulk Content Import Tool</h1>
      <p>Upload CSV files to import vocabulary quickly</p>
      
      <div style="background: white; padding: 2rem; border-radius: 12px; margin: 2rem 0; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        <h2>Upload CSV File</h2>
        <input type="file" accept=".csv" (change)="onFileSelected($event)" #file hidden>
        <button (click)="file.click()" style="background: #27ae60; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer;">
          Choose CSV File
        </button>
        <div *ngIf="selectedFile" style="margin-top: 1rem; color: #27ae60;">
          ✅ {{ selectedFile.name }}
        </div>
      </div>
      
      <div *ngIf="parsedData.length > 0" style="background: white; padding: 2rem; border-radius: 12px; margin: 2rem 0; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        <h2>Preview: {{ parsedData.length }} items</h2>
        <div *ngIf="errors.length > 0" style="background: #f8d7da; padding: 1rem; border-radius: 6px; margin-bottom: 1rem; color: #721c24;">
          <strong>{{ errors.length }} Errors Found</strong>
        </div>
        <button (click)="importData()" [disabled]="errors.length > 0 || importing" 
          style="background: #27ae60; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer; margin-right: 0.5rem;">
          {{ importing ? '⏳ Importing...' : '🚀 Import Data' }}
        </button>
        <button (click)="downloadJSON()" style="background: #95a5a6; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer;">
          📤 Export JSON
        </button>
        <div *ngIf="importComplete" style="background: #d4edda; padding: 1rem; border-radius: 6px; margin-top: 1rem; color: #155724;">
          ✅ Imported {{ importedCount }} items!
        </div>
      </div>
      
      <div style="background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        <h2>Instructions</h2>
        <ol style="line-height: 1.8;">
          <li>Use the CSV template in <code>/content/templates/vocabulary-template.csv</code></li>
          <li>Fill in your vocabulary data</li>
          <li>Upload the CSV file</li>
          <li>Review and import</li>
        </ol>
      </div>
    </div>
  `
})
export class BulkImportComponent {
  selectedFile: File | null = null;
  parsedData: any[] = [];
  errors: string[] = [];
  importing = false;
  importComplete = false;
  importedCount = 0;
  
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file?.name.endsWith('.csv')) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const lines = e.target.result.split('\n').filter((l: string) => l.trim() && !l.startsWith('#'));
        const headers = lines[0].split(',').map((h: string) => h.trim());
        this.parsedData = [];
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map((v: string) => v.trim());
          const item: any = {};
          headers.forEach((h: string, idx: number) => { item[h] = values[idx] || ''; });
          this.parsedData.push(item);
        }
        this.validate();
      };
      reader.readAsText(file);
    }
  }
  
  private validate(): void {
    this.errors = [];
    this.parsedData.forEach((item, i) => {
      if (!item.id || !item.german || !item.igbo) {
        this.errors.push(`Row ${i+2}: Missing required field`);
      }
    });
  }
  
  downloadJSON(): void {
    const json = JSON.stringify(this.parsedData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vocabulary.json';
    a.click();
    window.URL.revokeObjectURL(url);
  }
  
  async importData(): Promise<void> {
    this.importing = true;
    await new Promise(r => setTimeout(r, 1000));
    this.importedCount = this.parsedData.length;
    this.importing = false;
    this.importComplete = true;
    alert('Demo: Connect to Firestore to actually save data');
  }
}
