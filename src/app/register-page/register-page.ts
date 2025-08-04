import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UsersService } from '../service/users-service';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIcon } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { Common } from '../service/common';


@Component({
  selector: 'app-register-page',
  imports: [FormsModule, CommonModule, ReactiveFormsModule, MatCardModule, MatIcon, MatSelectModule],
  templateUrl: './register-page.html',
  styleUrl: './register-page.scss'
})
export class RegisterPage {
  profileImage: string | ArrayBuffer | null = null;
  uploadedImagePath: string = '';
  users: any[] = []
  roles: any[] = []
  userForm!: FormGroup
  isSubmitted: boolean = false
  age: string = ""
  showClearButton = false;
  isPasswordVisible = false;
  formData = new FormData();


  usersService: UsersService = inject(UsersService)
  common: Common = inject(Common)

  cdr = inject(ChangeDetectorRef)

  registerForm: any;
  emailExists: boolean=false;


  ngOnInit() {
    this.getRoles({ someData: 'admin' });

    this.userForm = this.formBuilder.group({
      name: [null, Validators.required],
      email: [null, [Validators.required]],
      password: [null, [Validators.required, Validators.minLength(6)]],
      role: [null, [Validators.required]],
    })

  }

  // toaster=inject(ToastrService)

  registerUser(data: any): void {
    this.isSubmitted = true;
    if (this.userForm.invalid) return;

    data.profile_picture = this.uploadedImagePath;
    data.created_by = 'admin';
    console.log(this.uploadedImagePath);
    this.usersService.uploadImage(this.formData).subscribe({
      next: (res: any) => {
        console.log(res);
        this.uploadedImagePath = res.image;
        data.profile_picture = res.image

        this.users = res
        //  this.toaster.success("Registered successfully!", "Success");
        // this.router.navigate(['/login']); 
      },
      error: (err: HttpErrorResponse) => {
        console.log(err);
        // this.toaster.error(err.error.message || "Registration failed", "Error");
      }
    });
    console.log(data);

 

    this.usersService.registerUser({ data: this.common.encryptData(data) }).subscribe({
      next: (res: any) => {
        const data = this.common.decryptData({ data: res })
        console.log(data);
        this.users = data
        console.log('register success');
        this.cdr.detectChanges()

        //  this.toaster.success("Registered successfully!", "Success");
        // this.router.navigate(['/login']); 
      },
      error: (err: HttpErrorResponse) => {
        console.log(err);
        // this.toaster.error(err.error.message || "Registration failed", "Error");

      }
    })
  }

//   registerUser(data: any): void {
//   this.isSubmitted = true;

//   if (this.userForm.invalid) return;

//   data.created_by = 'admin';

//   // Upload image first
//   this.usersService.uploadImage(this.formData).subscribe({
//     next: (res: any) => {
//       this.uploadedImagePath = res.image;
//       data.profile_picture = res.image;

//       // Now proceed with registration after image upload
//       this.usersService.registerUser({ data: this.common.encryptData(data) }).subscribe({
//         next: (res: any) => {
//           const decrypted = this.common.decryptData({ data: res });

//           if (decrypted.status === 'error' && decrypted.message === 'Email already exists') {
//             this.emailExists = true;
//           } else {
//             this.emailExists = false;
//             this.users = decrypted;
//             console.log('Register success');
//             this.cdr.detectChanges();
//             // this.toaster.success("Registered successfully!", "Success");
//             // this.router.navigate(['/login']);
//           }
//         },
//         error: (err: HttpErrorResponse) => {
//           console.log('Registration error', err);
//           // this.toaster.error(err.error.message || "Registration failed", "Error");
//         }
//       });
//     },
//     error: (err: HttpErrorResponse) => {
//       console.log('Image upload error', err);
//       // this.toaster.error("Image upload failed", "Error");
//     }
//   });
// }


  constructor(private fb: FormBuilder) {
    this.userForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['', Validators.required],
    });
  }
  onFileSelected(event: any): void {
    console.log(event);


    const file = event.target.files[0];
    if (file) {
      console.log(file);

      const reader = new FileReader();
      reader.onload = () => {
        this.profileImage = reader.result;
      };
      reader.readAsDataURL(file);
    }
    this.formData.append('profile_picture', file);

  }
  getRoles(data: any): void {
    this.usersService.gettingRoles(data).subscribe({
      next: (res: any) => {
        console.log(res);
        this.roles = res
        // this.toaster.success("Registered successfully!", "Success");
        // this.router.navigate(['/login']);
      },
      error: (err: HttpErrorResponse) => {
        console.log(err);
        // this.toaster.error(err.error.message || "Registration failed", "Error");

      }
    })
  }
  togglePasswordVisibility() {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  checkInput() {
    this.showClearButton = this.userForm.get('age')?.value.length > 0;
  }

  clearInput() {
    this.userForm.get('age')?.setValue('');
    this.showClearButton = false;
  }

  formBuilder: FormBuilder = inject(FormBuilder)

}
