import { CommonModule } from '@angular/common';
import { Component, inject, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UsersService } from '../service/users-service';
import { Common } from '../service/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-roles',
  imports: [FormsModule, CommonModule, MatDatepickerModule,
    MatNativeDateModule, MatFormFieldModule, MatInputModule, MatDatepickerModule, MatInputModule,
    MatIconModule,
    MatFormFieldModule,
    FormsModule, CommonModule, MatDialogModule, MatCardModule, MatSelectModule, ReactiveFormsModule, MatInputModule,
    MatAutocompleteModule,
    ReactiveFormsModule],
  templateUrl: './roles.html',
  styleUrl: './roles.scss'
})
export class Roles {

  usersService: UsersService = inject(UsersService);
  common: Common = inject(Common)
  roles: any[] = [];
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
  newRole = '';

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
  value = '';


  showFilters: boolean = false



  submitGenre() {
    if (!this.newRole.trim()) return;

    const payload = { name: this.newRole.trim() };

    const encryptedPayload = { data: this.common.encryptData(payload) };

    this.usersService.addRole(encryptedPayload).subscribe({
      next: (res) => {
        console.log('Role added:', res);
        this.getRoles();
        this.matDialogRef.close();
        // this.toaster.success("Genre Added successfully!", "Success");
      },
      error: (err) => {
        console.error('Error adding genre:', err);
      }
    });
  }


  editRole = {
    id: null,
    name: ''
  };

  openEditPopup(role: any, dialogTemplate: TemplateRef<any>) {
  // console.log('RAW ROLE:', role); // ✅ check this log
  // console.log('role.id:', role?.id); // ✅ make sure it's not undefined or null
  // console.log('role.name:', role?.name);
    
    this.editRole = {
      id: role.id,
      name: role.name
      
    };
    this.matDialogRef = this.matDialog.open(dialogTemplate);
      console.log("djkkkkkkkkk",role.id);

  }

  closeDialog() {
    if (this.matDialogRef) {
      this.matDialogRef.close();
    }
  }

  roleUpdate() {
    const payload = {
      id: this.editRole.id,
      name: this.editRole.name
    };

    const encryptedPayload = { data: this.common.encryptData(payload) };

    this.usersService.updateRole(encryptedPayload).subscribe({
      next: (res) => {
        console.log('Role updated:', res);
        this.closeDialog();
        this.editRole = { id: null, name: '' };
        this.getRoles(); // reload roles list
      },
      error: (err) => {
        console.error('Error updating role:', err);
      }
    });
  }



























  ngOnInit() {

    this.getRoles();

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
  openDialog(content: any) {

    this.matDialogRef = this.matDialog.open(content, {
      disableClose: false,
      height: 'auto',
      width: '450px',
    });
  }
  editDialog(content: any) {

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

  toggleFilter() {
    this.showFilters = !this.showFilters
  }
}
