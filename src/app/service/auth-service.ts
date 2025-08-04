import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor() { }
    permissions: string[] = [];

  setPermissions(perms: string[]) {
    this.permissions = perms;
    localStorage.setItem('permissions', JSON.stringify(perms));
  }

  hasPermission(name: string): boolean {
    return this.permissions.includes(name);
  }
}
