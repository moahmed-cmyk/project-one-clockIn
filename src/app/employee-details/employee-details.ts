import { CommonModule } from '@angular/common';
import { Component, Inject, inject, TemplateRef } from '@angular/core';
import { FormControl, FormGroupDirective, FormsModule, NgForm, ReactiveFormsModule, Validators } from '@angular/forms';
import { ErrorStateMatcher, MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UsersService } from '../service/users-service';
import { Common } from '../service/common';
import { MatIconModule } from '@angular/material/icon';
import { ChangeDetectorRef } from '@angular/core';

import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatAutocompleteModule } from "@angular/material/autocomplete";
import { MatSelectModule } from "@angular/material/select";
import { title } from 'process';



/** Error when invalid control is dirty, touched, or submitted. */
export class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

@Component({
  selector: 'app-employee-details',
  imports: [FormsModule, CommonModule, MatDatepickerModule,
    MatNativeDateModule, MatFormFieldModule, MatInputModule, MatDatepickerModule, MatIconModule, MatDialogModule, MatAutocompleteModule, MatSelectModule,ReactiveFormsModule],
  templateUrl: './employee-details.html',
  styleUrl: './employee-details.scss'
})
export class EmployeeDetails {
  usersService: UsersService = inject(UsersService);
  common: Common = inject(Common)
  user: any[] = [];
  roles: any[] = [];
  attendance: any;
  clockInTime: Date | null = null;
  elapsedTime: string = '00:00:00';
  startDate: Date | null = null;
  endDate: Date | null = null;
  selectedDate: Date | null = null;
  matDialogRef!: MatDialogRef<any>;
  public matDialog = inject(MatDialog)
  constructor(private cdr: ChangeDetectorRef) { }


  currentTime: string = '';
  isClockedIn: boolean = false;
  elapsedTimer: any;
  currentTimeTimer: any;
  timer: string = '00:00:00';
  private timerInterval: any;
  totalItems = 0;

  searchText: string = '';
  pageSize: number = 7;
  pageIndex: number = 0;
  value = 'Clear me';

  showFilters: boolean = false

  listPrivileges: boolean = this.common.checkPrivileges('employee_detail list')
  createPrivileges: boolean = this.common.checkPrivileges('employee_detail create')
  updatePrivileges: boolean = this.common.checkPrivileges('employee_detail update')
  deletePrivileges: boolean = this.common.checkPrivileges('employee_detail delete')



  emailFormControl = new FormControl('', [Validators.required, Validators.email]);

  matcher = new MyErrorStateMatcher();

  ngOnInit() {
    const userId = localStorage.getItem('userId');
    if (userId) {
      const req = { userId: parseInt(userId) };
      this.usersService.getUsersById({ data: this.common.encryptData(req) }).subscribe({
        next: (res: any) => {
          const userData = this.common.decryptData({ data: res });
          this.user = userData;
          console.log("User detail:", userData);
        },
        error: (err) => {
          console.error('Failed to fetch user detail', err);
        }
      });
    }
    this.getUser();
    this.getRoles();
  }

  onSearchChange() {
    this.getUser(this.searchText)
  }


  getUser(title?: string) {
    const userId = localStorage.getItem('userId');

    const req = {
      usersId: userId,
      name: title || this.searchText || ''

    };
    console.log(req);
    console.log(this.common.encryptData(req));


    this.usersService.getUsers({ data: this.common.encryptData(req) }).subscribe({
      next: (res: any) => {

        const userData = this.common.decryptData({ data: res });
        console.log("User detail:", userData);
        this.user = userData;
      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });
  }


  formatDate(date: Date): string {
    return new Date(date).toISOString().split('T')[0];
  }

  toggleFilter() {
    this.showFilters = !this.showFilters
  }


  getRoles(name?: string): void {

    const payload = {
      name: name || this.searchText || ''
    };
    if (name) payload.name = name;
    this.usersService.gettingRoles(payload).subscribe({
      next: (res) => {
        console.log(res);
        this.roles = res;
        // this.totalItems = res.total;
      },
      error: (err) => {
        console.error('Error fetching book details:', err);
      }
    });
  }















  openEditPopup(user: any, dialogTemplate: TemplateRef<any>) {
    // console.log('RAW ROLE:', role); // ✅ check this log
    // console.log('role.id:', role?.id); // ✅ make sure it's not undefined or null
    // console.log('role.name:', role?.name);
    console.log(user);

    this.editName = {
      id: user.id,
      name: user.name,
      role: user.roleId,
      email: user.email

    };
    console.log('Selected role ID for editing:', this.editName.role);
    console.log('Roles list:', this.roles);
    this.matDialogRef = this.matDialog.open(dialogTemplate);


  }

  roleUpdate() {
    const payload = {
      id: this.editName.id,
      name: this.editName.name,
      role: this.editName.role,
      email: this.editName.email
    };
    console.log(payload);


    const encryptedPayload = { data: this.common.encryptData(this.editName) };
    console.log(this.editName);


    this.usersService.updateUserDetail(encryptedPayload).subscribe({
      next: (res) => {
        console.log(' updated:', res);
        this.closeDialog();
        this.getUser();
      },
      error: (err) => {
        console.error('Error updating role:', err);
      }
    });
  }


  closeDialog() {
    if (this.matDialogRef) {
      this.matDialogRef.close();
    }
  }

  editName = {
    id: null,
    name: '',
    role: null,
    email: null
  };


}
