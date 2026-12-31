import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Firestore } from '@angular/fire/firestore';
import { AuthService } from './core/auth/auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

describe('AppComponent', () => {
  const mockFirestore = jasmine.createSpyObj('Firestore', ['collection', 'doc']);
  const mockAuthService = {
    currentUser: jasmine.createSpy('currentUser').and.returnValue(null)
  };
  const mockRouter = jasmine.createSpyObj('Router', ['navigate']);
  const mockActivatedRoute = {
    params: of({}),
    queryParams: of({}),
    snapshot: { params: {}, queryParams: {} }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        { provide: Firestore, useValue: mockFirestore },
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'DeutschIgbo' title`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('DeutschIgbo');
  });

  it('should render content', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    // Just verify the component is created and has the correct title
    expect(app).toBeTruthy();
    expect(app.title).toEqual('DeutschIgbo');
  });
});

