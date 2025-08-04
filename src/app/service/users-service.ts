import { HttpClient, HttpEvent, HttpHandler, HttpHeaders, HttpRequest } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Common } from './common';


@Injectable({
  providedIn: 'root'
})
export class UsersService {
  router: any;

  common: Common = inject(Common)

  constructor() { }
  http: HttpClient = inject(HttpClient);

  registerUser(req: any): Observable<any> {

    return this.http.post('/register', req)
  }
  uploadImage(req: any): Observable<any> {
    return this.http.post('/image/upload', req)
  }
  gettingRoles(req: any): Observable<any> {
    return this.http.post('/roles', req)
  }
  addAttendance(req: any): Observable<any> {
    return this.http.post('/attendance/add', req)
  }
  addRole(req: any): Observable<any> {
    return this.http.post('/role/add', req)
  }
  getPermissionDetail(req: any): Observable<any> {
    return this.http.post('/permissionHasRole', req)
  }
  allPermission(req: any): Observable<any> {
    return this.http.post('/permissions', req)
  }
  addPermission(req: any): Observable<any> {
    return this.http.post('/permission/add', req)
  }
  permissionAndRoleDetail(req: any): Observable<any> {
    return this.http.post('/permissionHasRole', req)
  }
  addRoleHasPermission(req: any): Observable<any> {
    return this.http.post('/permissionHasRole/add', req)
  }
  getRoleIdHasPrivileges(req: any): Observable<any> {
    return this.http.post('/role/privileges', req)
  }

  getAttendanceByUser(payload: any): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`  
    });

    const encryptedData = {
      data: this.common.encryptData(payload)
    };

    return this.http.post('/attendance', payload, { headers });
  }
    getAttendance(payload: any): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    const encryptedData = {
      data: this.common.encryptData(payload)
    };

    return this.http.post('/attendances', payload, { headers });
  }
  loginUser(req: any): Observable<any> {
    return this.http.post('/login', req)
  }
  updateAttendance(req: any): Observable<any> {
    return this.http.post('/attendance/update', req)
  }
  getUsers(data: any) {
    return this.http.post('/users', data);
  }
  getUserPermissions(data: any) {
    return this.http.post('/permissionHasRole/add', data);
  }
  updateRole(data: any) {
    return this.http.post('/role/update', data);
  }
  updateUserDetail(data: any) {
    return this.http.post('/users/update', data);
  }
  mapPermissionsToRole(data: any) {
    return this.http.post('/permission/mapToRole',  data  );
  }
  getUsersById(data: any) {

    return this.http.post('/user', data);
  }
  removePermissionFromRole(payload: any) {

    return this.http.post('/permission/delete/mapToRole', payload);
  }

  isAdmin() {
    throw new Error('Method not implemented.');
  }
  private currentUser: any;

  setUser(user: any): void {
    this.currentUser = user;
  }

  getUser(): any {
    return this.currentUser;
  }

  getLoggedInUser() {
    const userData = localStorage.getItem('userLoginDetail');
    return userData ? JSON.parse(userData) : null;

  }

  canActivate(): boolean {
    const user = JSON.parse(localStorage.getItem('userLoginDetail') || '{}');
    if (user && user.account === true) {
      return true;
    } else {
      this.router.navigate(['/login']);
      return false;
    }
  }

  getToken(): string {
    return this.currentUser?.token;
  }

  // intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
  //   const token = localStorage.getItem('token');

  //   if (token) {
  //     const cloned = req.clone({
  //       setHeaders: {
  //         Authorization: `Bearer ${token}`
  //       }
  //     });
  //     return next.handle(cloned);
  //   }

  //   return next.handle(req);
  // }
}
