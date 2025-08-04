import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UsersService } from '../service/users-service';
import { UserState } from '../service/user-state';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Common } from '../service/common';
import { log } from 'node:console';

@Component({
  selector: 'app-lopgin-page',
  imports: [FormsModule, CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login-page.html',
  standalone: true,
  styleUrl: './login-page.scss'
})
export class LoginPage {
  users: any[] = [];
  permissions: any[] = [];
  userForm!: FormGroup;
  isSubmitted: boolean = false;
  age: string = "";
  showClearButton = false;
  isPasswordVisible = false;
  name: any;

  constructor(private fb: FormBuilder, private router: Router) {
    this.userForm = this.fb.group({
      email: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  usersService: UsersService = inject(UsersService);
  userState: UserState = inject(UserState);
  common: Common = inject(Common)
  // toaster = inject(ToastrService)

  email = '';
  password = '';

  loginUser(data: any): void {
    this.usersService.loginUser({ data: this.common.encryptData(data) }).subscribe({
      next: (res: any) => {
        const data = this.common.decryptData({ data: res });
        console.log("Decrypted login data:", data);
        // localStorage.setItem('userPermissions', JSON.stringify());

        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        if (data.userId) {
          localStorage.setItem('userId', data.userId);
        }
        if (data.role) {
          localStorage.setItem('userRole', data.role);
        }
        if (data.privileges) {
          localStorage.setItem('privileges', data.privileges);
        }

        const permissionList = localStorage.getItem('userPermissions');
        if (permissionList) {
          const parsedPermissions = JSON.parse(permissionList);
          console.log("User permissions from localStorage:", parsedPermissions);
        }
        
        const permissionPayload = {
          role_name: data.role
        };



        if (data.account === true) {
          this.userState.setUser(data);
          localStorage.setItem('userLoginDetail', JSON.stringify(data));

          if (data.role === 'admin') {
            this.router.navigate(['/admin-page']);
          } else {
            this.router.navigate(['/employee-page']);
          }
        } else {
          alert('Login failed. Invalid account.');
        }





        // this.usersService.getUserPermissions({ data: this.common.encryptData(permissionPayload) }).subscribe({
        //   next: (res: any) => {
        //     const permissionData = this.common.decryptData({ data: res });
        //     console.log("Permissions:", permissionData);

        //     localStorage.setItem('userPermissions', JSON.stringify(permissionData));

        //     if (data.account === true) {
        //       this.userState.setUser(data);
        //       localStorage.setItem('userLoginDetail', JSON.stringify(data));

        //       if (data.role === 'admin') {
        //         this.router.navigate(['/admin-page']);
        //       } else {
        //         this.router.navigate(['/employee-page']);
        //       }
        //     } else {
        //       alert('Login failed. Invalid account.');
        //     }
        //   },
        //   error: (err: HttpErrorResponse) => {
        //     console.error("Permission fetch error:", err);
        //     alert('Failed to load permissions.');
        //   }
        // });
      },
      error: (err: HttpErrorResponse) => {
        alert('Login failed');
      }
    });
  }

  getPermissionDetail(searchText?: string) {

    const req = {
      name: this.name,
      limit: 80,
      offset: 0,
    };
    console.log(req);
    console.log(this.common.encryptData(req));

    this.usersService.getPermissionDetail({ data: this.common.encryptData(req) }).subscribe({

      next: (res: any) => {
        const userData = this.common.decryptData({ data: res });
        console.log("permission detail:", userData);
        this.permissions = userData;
        localStorage.setItem('userPermissions', JSON.stringify(userData));
      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });
  }




  togglePasswordVisibility() {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  checkInput() {
    this.showClearButton = this.userForm.get('email')?.value.length > 0;
  }

  clearInput() {
    this.userForm.get('age')?.setValue('');
    this.showClearButton = false;
  }

  formBuilder: FormBuilder = inject(FormBuilder)

  ngOnInit() {
    this.userForm = this.formBuilder.group({
      email: [null, Validators.required],
      password: [null, [Validators.required]],
    });
    const user = JSON.parse(localStorage.getItem('userLoginDetail') || '{}');
    if (user.account === true) {
      if (user.role === 'admin') {
        this.router.navigate(['/admin-page']);
      } else {
        this.router.navigate(['/empty-page']);
      }
    }
    this.getPermissionDetail();

  }

}
