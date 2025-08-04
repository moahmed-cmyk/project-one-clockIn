import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserState {

    private userSubject = new BehaviorSubject<any>(null); 
constructor() {
  if (typeof window !== 'undefined' && localStorage) {
    const savedUser = localStorage.getItem('userLoginDetail');
    if (savedUser) {
      this.userSubject.next(JSON.parse(savedUser));
    }
  }
}

  setUser(user: any): void {
    this.userSubject.next(user);
    localStorage.setItem('userLoginDetail', JSON.stringify(user));
    localStorage.setItem('userId', user.userId.toString());
    localStorage.setItem('userRole', user.role); 
  }

  // Get user as observable
  getUser(): Observable<any> {
    return this.userSubject.asObservable();
  }

  getCurrentUser(): any {
    return this.userSubject.getValue();
  }

  clearUser(): void {
    this.userSubject.next(null);
    localStorage.clear();
  }
}
