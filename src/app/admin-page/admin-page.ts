import { Component, inject, TemplateRef, ViewChild } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { UsersService } from '../service/users-service';
import { Common } from '../service/common';
import { HttpErrorResponse } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogRef } from '@angular/material/dialog';
import { map, Observable, startWith } from 'rxjs';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { ChangeDetectorRef } from '@angular/core';



@Component({
  selector: 'app-admin-page',
  imports: [MatInputModule,
    MatIconModule,
    MatFormFieldModule,
    FormsModule, CommonModule, MatDialogModule, MatCardModule, MatIcon, MatSelectModule, ReactiveFormsModule, MatInputModule,
    MatAutocompleteModule,
    ReactiveFormsModule],
  templateUrl: './admin-page.html',
  styleUrl: './admin-page.scss'
})
export class AdminPage {

  matDialogRef!: MatDialogRef<any>;
  formBuilder: FormBuilder = inject(FormBuilder)


  searchText: string = '';

  isClockedIn: boolean = false;
  showFilters: boolean = false

  public matDialog = inject(MatDialog)

  userDetail: any;
  startDate: string = '';
  name?: string;
  endDate: string = '';
  attendance: any;
  private timerInterval: any;
  timer: string = '00:00:00';
  selectedUser: any = null;
  emailExists: boolean=false;











  onUserSelected(event: MatAutocompleteSelectedEvent) {
    const selectedName = event.option.value;
    this.selectedUser = this.users.find(user => user.name === selectedName);
    if (this.selectedUser) {
      this.searchText = this.selectedUser.name; // sets input value
      localStorage.setItem('selectedUser', JSON.stringify(this.selectedUser));
    }
  }













  @ViewChild('addOrUpdateDialog') addOrUpdateDialog!: TemplateRef<any>;
  myControl = new FormControl('');
  users: any[] = [];
  filteredOptions!: Observable<string[]>;


  openDialog(content: any) {

    this.matDialogRef = this.matDialog.open(content, {
      disableClose: false,
      height: 'auto',
      width: '450px',
    });
  }

  onSearchChange(): void {
    this.getUser(this.searchText);
    console.log('Searching for:', this.searchText);
  }

  checkClock(content: any) {

    this.matDialogRef = this.matDialog.open(content, {
      disableClose: false,
      height: 'auto',
      width: '450px',
    });
  }



  toggleClock() {
    if (this.isClockedIn) {
      this.clockOut();
    } else {
      this.clockIn();
    }
    this.isClockedIn = !this.isClockedIn
  }

  // clockIn() {

  //   function toISTString(date: Date): string {
  //     return new Date(date.getTime() + (5.5 * 60 * 60 * 1000)) // Add 5:30
  //       .toISOString()
  //       .slice(0, 19)
  //       .replace('T', ' ');
  //   }
  //   const clockInTime = new Date();

  //   const istClockIn = toISTString(clockInTime);
  //   const userId = this.selectedUser?.id || parseInt(localStorage.getItem('userId')!);

  //   const payload = {
  //     users_id: userId,
  //     clock_in: istClockIn
  //   };
  //   this.usersService.addAttendance({ data: this.common.encryptData(payload) }).subscribe({
  //     next: (res: any) => {
  //       const attendanceData = this.common.decryptData({ data: res });
  //       this.attendance = attendanceData;
  //       console.log("User detail:", attendanceData);
  //       localStorage.setItem('isClockedIn', 'true');
  //       localStorage.setItem('clockInTime', clockInTime.toString());

  //       this.startTimer(clockInTime);

  //       this.isClockedIn = true;
  //       this.getAttendance()
  //     },
  //     error: (err) => {
  //       console.error('Failed to fetch user detail', err);
  //     }
  //   });
  // }

  clockIn() {
    function toISTString(date: Date): string {
      return new Date(date.getTime() + (5.5 * 60 * 60 * 1000)) // Add 5:30
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');
    }

    const clockInTime = new Date();
    const istClockIn = toISTString(clockInTime);

    const userId = this.selectedUser?.id || parseInt(localStorage.getItem('userId')!);

    const payload = {
      users_id: userId,
      clock_in: istClockIn
    };

    this.usersService.addAttendance({ data: this.common.encryptData(payload) }).subscribe({
      next: (res: any) => {
        const attendanceData = this.common.decryptData({ data: res });
        this.attendance = attendanceData;
        console.log("User detail:", attendanceData);

        // ✅ Store user and status for later
        localStorage.setItem('isClockedIn', 'true');
        localStorage.setItem('clockInTime', clockInTime.toString());

        if (this.selectedUser) {
          localStorage.setItem('selectedUser', JSON.stringify(this.selectedUser));
          this.searchText = this.selectedUser.name; // just in case
          this.users = [this.selectedUser];         // only show selected user
        }

        this.startTimer(clockInTime);
        this.isClockedIn = true;

        this.getAttendance();
      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });
  }


  // clockOut() {
  //   if (!this.selectedUser) {
  //     console.error("No user selected for clock-out.");
  //     return;
  //   }
  //   function toISTString(date: Date): string {
  //     return new Date(date.getTime() + (5.5 * 60 * 60 * 1000))
  //       .toISOString()
  //       .slice(0, 19)
  //       .replace('T', ' ');
  //   }
  //   const clockOutTime = new Date();
  //   const istClockOut = toISTString(clockOutTime);
  //   const userId = parseInt(localStorage.getItem('userId')!);

  //   const payload = {
  //     users_id: userId,
  //     clock_out: istClockOut
  //   };

  //   this.usersService.updateAttendance({ data: this.common.encryptData(payload) }).subscribe({
  //     next: (res: any) => {
  //       const result = this.common.decryptData({ data: res });
  //       console.log("Clock-out success:", result);
  //       localStorage.removeItem('isClockedIn');
  //       localStorage.removeItem('clockInTime');
  //       this.stopTimer();
  //       this.isClockedIn = false;
  //       this.getAttendance()
  //     },
  //     error: (err) => {
  //       console.error("Clock-out error:", err);
  //     }
  //   });
  // }

  clockOut() {
    if (!this.selectedUser) {
      console.error("No user selected for clock-out.");
      return;
    }

    function toISTString(date: Date): string {
      return new Date(date.getTime() + (5.5 * 60 * 60 * 1000))
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');
    }

    const clockOutTime = new Date();
    const istClockOut = toISTString(clockOutTime);

    const payload = {
      users_id: this.selectedUser.id,
      clock_out: istClockOut
    };

    this.usersService.updateAttendance({ data: this.common.encryptData(payload) }).subscribe({
      next: (res: any) => {
        const response = this.common.decryptData({ data: res });
        console.log("Clocked out successfully:", response);
        this.isClockedIn = false;
        this.stopTimer(); // if you're running a timer
        this.getAttendance(); // refresh attendance records
        localStorage.removeItem('isClockedIn');
        localStorage.removeItem('clockInTime');
      },
      error: (err) => {
        console.error('Failed to clock out', err);
      }
    });
  }




  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
      this.timer = '00:00:00';
    }
  }

  startTimer(startTime: Date) {
    this.stopTimer();

    this.timerInterval = setInterval(() => {
      const now = new Date();
      const diff = now.getTime() - new Date(startTime).getTime();

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      this.timer =
        `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
    }, 1000);
  }
  pad(num: number): string {
    return num < 10 ? '0' + num : num.toString();
  }

  toggleFilter() {
    this.showFilters = !this.showFilters
  }

  profileImage: string | ArrayBuffer | null = null;
  uploadedImagePath: string = '';
  roles: any[] = []
  attendances: any[] = []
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


  // ngOnInit() {

  //   const isClockedIn = localStorage.getItem('isClockedIn');
  //   const clockInTimeStr = localStorage.getItem('clockInTime');
  //   this.getRoles({ someData: 'admin' });
  //   const userId = localStorage.getItem('userId');
  //   if (userId) {
  //     const req = { userId: parseInt(userId) };
  //     this.usersService.getUsersById({ data: this.common.encryptData(req) }).subscribe({
  //       next: (res: any) => {
  //         const userData = this.common.decryptData({ data: res });
  //         this.userDetail = userData;
  //       },
  //       error: (err) => {
  //         console.error('Failed to fetch user detail', err);
  //       }
  //     });
  //   }
  //   this.getAttendance();
  //   this.getUser();

  //   this.filteredOptions = this.myControl.valueChanges.pipe(
  //     startWith(''),
  //     map(value => this._filter(value || '')),
  //   );

  //   if (isClockedIn === 'true' && clockInTimeStr) {
  //     const clockInTime = new Date(clockInTimeStr);
  //     this.startTimer(clockInTime); // optional: continue the timer
  //     this.isClockedIn = true;
  //   }


  //   const storedUser = localStorage.getItem('selectedUser');
  //   if (storedUser) {
  //     this.selectedUser = JSON.parse(storedUser);
  //     this.searchText = this.selectedUser.name;
  //   }

  // }

  ngOnInit() {
    const isClockedIn = localStorage.getItem('isClockedIn');
    const clockInTimeStr = localStorage.getItem('clockInTime');
    const storedUser = localStorage.getItem('selectedUser'); // Declare early

    this.getRoles({ someData: 'admin' });

    const userId = localStorage.getItem('userId');
    if (userId) {
      const req = { userId: parseInt(userId) };
      this.usersService.getUsersById({ data: this.common.encryptData(req) }).subscribe({
        next: (res: any) => {
          const userData = this.common.decryptData({ data: res });
          this.userDetail = userData;
        },
        error: (err) => {
          console.error('Failed to fetch user detail', err);
        }
      });
    }

    this.getAttendance();

    // Restore selected user and limit users list
    if (isClockedIn === 'true' && storedUser && clockInTimeStr) {
      const clockInTime = new Date(clockInTimeStr);
      this.startTimer(clockInTime);
      this.isClockedIn = true;

      this.selectedUser = JSON.parse(storedUser);
      this.searchText = this.selectedUser.name;
      this.users = [this.selectedUser]; // Only show selected user
    } else {
      this.getUser(); // Load full user list only if not clocked in
    }

    // Autocomplete filtering setup
    this.filteredOptions = this.myControl.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value || '')),
    );
  }


  private _filter(name: string): string[] {
    const filterValue = name.toLowerCase();

    return this.users.filter(user => user.name.toLowerCase().includes(filterValue));

  }

  // toaster=inject(ToastrService)

  // registerUser(data: any): void {
  //   this.isSubmitted = true;
  //   if (this.userForm.invalid) return;
  //   if (this.userForm.invalid || !this.uploadedImagePath) {
  //     if (!this.uploadedImagePath) {
  //       alert("Profile picture is required.");
  //     }
  //     return;
  //   }


  //   data.profile_picture = this.uploadedImagePath;
  //   data.created_by = 'admin';
  //   console.log(this.uploadedImagePath); // likely prints null
  //   this.usersService.uploadImage(this.formData).subscribe({
  //     next: (res: any) => {
  //       console.log(res);
  //       this.uploadedImagePath = res.image;
  //       data.profile_picture = res.image

  //       this.users = res
  //       //  this.toaster.success("Registered successfully!", "Success");
  //       // this.router.navigate(['/login']); 
  //     },
  //     error: (err: HttpErrorResponse) => {
  //       console.log(err);
  //       // this.toaster.error(err.error.message || "Registration failed", "Error");
  //     }
  //   });
  //   console.log(data);

  //   this.usersService.registerUser({ data: this.common.encryptData(data) }).subscribe({
  //     next: (res: any) => {
  //       const data = this.common.decryptData({ data: res })
  //       console.log(data);
  //       this.users = data
  //       console.log('register success');
  //       this.matDialogRef.close();

  //       //  this.toaster.success("Registered successfully!", "Success");
  //       // this.router.navigate(['/login']); 
  //     },
  //     error: (err: HttpErrorResponse) => {
  //       console.log(err);
  //       // this.toaster.error(err.error.message || "Registration failed", "Error");

  //     }
  //   })
  // }

  registerUser(data: any): void {
    this.isSubmitted = true;

    if (this.userForm.invalid) return;

    data.created_by = 'admin';

    // Upload image first
    this.usersService.uploadImage(this.formData).subscribe({
      next: (res: any) => {
        this.uploadedImagePath = res.image;
        data.profile_picture = res.image;

        // Now proceed with registration after image upload
        this.usersService.registerUser({ data: this.common.encryptData(data) }).subscribe({
          next: (res: any) => {
            const decrypted = this.common.decryptData({ data: res });

            if (decrypted.status === 'error' && decrypted.message === 'Email already exists') {
              this.emailExists = true;
            } else {
              // this.emailExists = false;s
              this.users = decrypted;
              console.log('Register success');
                this.matDialogRef.close(); 
              // this.toaster.success("Registered successfully!", "Success");
              // this.router.navigate(['/login']);
            }

          },
          error: (err: HttpErrorResponse) => {
            console.log('Registration error', err);
            // this.toaster.error(err.error.message || "Registration failed", "Error");
          }
        });
      },
      error: (err: HttpErrorResponse) => {
        console.log('Image upload error', err);
        // this.toaster.error("Image upload failed", "Error");
      }
    });
  }


  constructor(private fb: FormBuilder) {
    this.userForm = this.fb.group({
      name: ['', Validators.required,],
     email: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._%+-]+@gmail\.com$/)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['', Validators.required],
    });
    dialog: MatDialog
  }
  onFileSelected(event: any): void {
    console.log(event);


    const file = event.target.files[0];
    if (file) {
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

  getAttendance() {
    const userId = localStorage.getItem('userId');

    const req = {
      usersId: userId,
      name: this.name,
      limit: 80,
      offset: 0,
      startDate: this.startDate,
      endDate: this.endDate,

    };
    console.log(req);
    console.log(this.common.encryptData(req));


    this.usersService.getAttendance({ data: this.common.encryptData(req) }).subscribe({
      next: (res: any) => {

        const userData = this.common.decryptData({ data: res });
        console.log("User detail:", userData);
        this.attendances = userData;
      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });
  }
  getUser(name?: string) {
    const userId = localStorage.getItem('userId');

    const req: any = {
      usersId: userId,
      name: name || this.searchText || ''



    };


    console.log(req);
    console.log(this.common.encryptData(req));

    if (name) req.name = name;
    this.usersService.getUsers({ data: this.common.encryptData(req) }).subscribe({
      next: (res: any) => {
        const userData = this.common.decryptData({ data: res });
        console.log("dwjjjjjjjjjjjjjjjjjjjjjjjjjjj:", userData);
        this.users = userData;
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
    this.showClearButton = this.userForm.get('age')?.value.length > 0;
  }

  clearInput() {
    this.userForm.get('age')?.setValue('');
    this.showClearButton = false;
  }

}
