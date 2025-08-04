import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { UsersService } from '../service/users-service';
import { Common } from '../service/common';
import { ToastrService } from 'ngx-toastr';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-permission-page',
  imports: [FormsModule, CommonModule, MatDatepickerModule,
    MatNativeDateModule, MatFormFieldModule, MatInputModule, MatDatepickerModule, MatInputModule,
    MatIconModule,
    MatFormFieldModule,
    FormsModule, CommonModule, MatDialogModule, MatCardModule, MatSelectModule, ReactiveFormsModule, MatInputModule,
    MatAutocompleteModule,
    ReactiveFormsModule],
  templateUrl: './permission-page.html',
  styleUrl: './permission-page.scss'
})
export class PermissionPage {
  usersService: UsersService = inject(UsersService);
  common: Common = inject(Common)
  permissions: any[] = [];
  userForm!: FormGroup
  attendance: any;
  clockInTime: Date | null = null;
  elapsedTime: string = '00:00:00';
  startDate: Date | null = null;
  endDate: Date | null = null;
  isSubmitted: boolean = false
  formData = new FormData();
  matDialogRef!: MatDialogRef<any>;
  public matDialog = inject(MatDialog)
  newPermission = '';
    name?: string;

  currentTime: string = '';
  isClockedIn: boolean = false;
  elapsedTimer: any;
  currentTimeTimer: any;
  timer: string = '00:00:00';
  private timerInterval: any;
  totalItems = 0;
  showClearButton = false;

  searchText: string = '';
  pageSize: number = 7;
  pageIndex: number = 0;

  showFilters: boolean = false



  ngOnInit() {
    this.getPermissionDetail();
  }

   getPermissionDetail() {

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
        console.log("User detail:", userData);
        this.permissions = userData;
      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });
  }



  submitPermission() {
    if (!this.newPermission.trim()) return;

    const payload = { name: this.newPermission.trim() };

    const encryptedPayload = { data: this.common.encryptData(payload) };

    this.usersService.addPermission(encryptedPayload).subscribe({
      next: (res) => {
        console.log('Permission added:', res);
        this.getPermissionDetail();
            this.matDialogRef.close(); 
        // this.toaster.success("Genre Added successfully!", "Success");
      },
      error: (err) => {
        console.error('Error adding genre:', err);
      }
    });


  }

  openDialog(content: any) {

    this.matDialogRef = this.matDialog.open(content, {
      disableClose: false,
      height: 'auto',
      width: '450px',
    });
  }


  formatDate(date: Date): string {
    return new Date(date).toISOString().split('T')[0];
  }

  checkInput() {
    this.showClearButton = this.userForm.get('age')?.value.length > 0;
  }

  clearInput() {
    this.userForm.get('age')?.setValue('');
    this.showClearButton = false;
  }

}
