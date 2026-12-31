import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Auth, user } from '@angular/fire/auth';
import { Firestore, collection, addDoc, getDocs, deleteDoc, doc } from '@angular/fire/firestore';
import { Storage, ref, uploadString, getDownloadURL, deleteObject } from '@angular/fire/storage';

interface TestResult {
  name: string;
  status: 'pending' | 'success' | 'error';
  message: string;
  details?: string;
  timestamp?: Date;
}

@Component({
  selector: 'app-firebase-test',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './firebase-test.component.html',
  styleUrl: './firebase-test.component.css'
})
export class FirebaseTestComponent implements OnInit {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private storage = inject(Storage);

  results = signal<TestResult[]>([]);
  isRunning = signal(false);
  overallStatus = signal<'pending' | 'success' | 'partial' | 'error'>('pending');

  ngOnInit() {
    this.initializeTests();
  }

  private initializeTests() {
    this.results.set([
      { name: 'Firebase Config', status: 'pending', message: 'Checking configuration...' },
      { name: 'Authentication Service', status: 'pending', message: 'Testing auth connection...' },
      { name: 'Firestore Database', status: 'pending', message: 'Testing database connection...' },
      { name: 'Cloud Storage', status: 'pending', message: 'Testing storage connection...' },
      { name: 'Network Connectivity', status: 'pending', message: 'Testing network...' }
    ]);
  }

  async runAllTests() {
    this.isRunning.set(true);
    this.initializeTests();

    await this.testFirebaseConfig();
    await this.testAuthentication();
    await this.testFirestore();
    await this.testStorage();
    await this.testNetworkConnectivity();

    this.calculateOverallStatus();
    this.isRunning.set(false);
  }

  private async testFirebaseConfig() {
    await this.delay(500);
    try {
      if (this.auth && this.firestore && this.storage) {
        this.updateResult('Firebase Config', 'success', 'All Firebase services initialized', 
          'Auth: OK | Firestore: OK | Storage: OK');
      } else {
        throw new Error('Services not initialized');
      }
    } catch (error: any) {
      this.updateResult('Firebase Config', 'error', 'Configuration failed', error.message);
    }
  }

  private async testAuthentication() {
    await this.delay(500);
    try {
      const userObservable = user(this.auth);
      
      return new Promise<void>((resolve) => {
        const sub = userObservable.subscribe({
          next: (currentUser) => {
            if (currentUser) {
              const email = currentUser.email || 'Unknown';
              const uid = currentUser.uid;
              this.updateResult('Authentication Service', 'success', 
                'Connected as: ' + email, 
                'UID: ' + uid);
            } else {
              this.updateResult('Authentication Service', 'success', 
                'Auth service working (not logged in)', 
                'Ready to accept sign-in requests');
            }
            sub.unsubscribe();
            resolve();
          },
          error: (error) => {
            this.updateResult('Authentication Service', 'error', 'Auth failed', error.message);
            sub.unsubscribe();
            resolve();
          }
        });
      });
    } catch (error: any) {
      this.updateResult('Authentication Service', 'error', 'Auth test failed', error.message);
    }
  }

  private async testFirestore() {
    await this.delay(500);
    try {
      const testCol = 'test_' + Date.now();
      const testData = { message: 'Test', timestamp: new Date() };

      const docRef = await addDoc(collection(this.firestore, testCol), testData);
      const snapshot = await getDocs(collection(this.firestore, testCol));
      await deleteDoc(doc(this.firestore, testCol, docRef.id));

      if (snapshot.size > 0) {
        const shortId = docRef.id.substring(0, 8);
        this.updateResult('Firestore Database', 'success', 
          'Read/Write operations successful', 
          'Test document: ' + shortId + '...');
      }
    } catch (error: any) {
      this.updateResult('Firestore Database', 'error', 
        'Firestore connection failed', 
        error.message || 'Check Firestore rules');
    }
  }

  private async testStorage() {
    await this.delay(500);
    try {
      const fileName = 'test_' + Date.now() + '.txt';
      const storageRef = ref(this.storage, 'tests/' + fileName);

      await uploadString(storageRef, 'Test');
      const url = await getDownloadURL(storageRef);
      await deleteObject(storageRef);

      if (url) {
        this.updateResult('Cloud Storage', 'success', 
          'Upload/Download successful', 
          'Test file: ' + fileName);
      }
    } catch (error: any) {
      this.updateResult('Cloud Storage', 'error', 
        'Storage connection failed', 
        error.message || 'Check Storage rules');
    }
  }

  private async testNetworkConnectivity() {
    await this.delay(500);
    try {
      await fetch('https://www.google.com/favicon.ico', { method: 'HEAD', mode: 'no-cors' });
      this.updateResult('Network Connectivity', 'success', 'Internet connection active', 'External services reachable');
    } catch (error: any) {
      this.updateResult('Network Connectivity', 'error', 'Network check failed', 'Check internet connection');
    }
  }

  private updateResult(name: string, status: TestResult['status'], message: string, details?: string) {
    const updated = this.results().map(r => 
      r.name === name ? { ...r, status, message, details, timestamp: new Date() } : r
    );
    this.results.set(updated);
  }

  private calculateOverallStatus() {
    const results = this.results();
    const successCount = results.filter(r => r.status === 'success').length;
    const errorCount = results.filter(r => r.status === 'error').length;

    if (errorCount === 0) {
      this.overallStatus.set('success');
    } else if (successCount > 0) {
      this.overallStatus.set('partial');
    } else {
      this.overallStatus.set('error');
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getStatusIcon(status: TestResult['status']): string {
    if (status === 'success') return '✅';
    if (status === 'error') return '❌';
    if (status === 'pending') return '⏳';
    return '❓';
  }

  getStatusClass(status: TestResult['status']): string {
    return 'status-' + status;
  }

  getOverallMessage(): string {
    const status = this.overallStatus();
    if (status === 'success') {
      return '🎉 All Firebase services are connected and working!';
    } else if (status === 'partial') {
      return '⚠️ Some Firebase services have issues. Check details below.';
    } else if (status === 'error') {
      return '❌ Firebase connection failed. Check configuration.';
    }
    return 'Click "Run Tests" to check Firebase connection';
  }
}
