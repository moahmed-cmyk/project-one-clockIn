import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { UsersService } from '../service/users-service';
import { Common } from '../service/common';
import { catchError, debounceTime, map, Observable, of, startWith, switchMap } from 'rxjs';
import { log } from 'console';

@Component({
  selector: 'app-permission-has-role',

  imports: [FormsModule, CommonModule, MatDatepickerModule,
    MatNativeDateModule, MatFormFieldModule, MatInputModule, MatDatepickerModule, MatInputModule,
    MatIconModule,
    MatFormFieldModule,
    FormsModule, CommonModule, MatDialogModule, MatCardModule, MatSelectModule, ReactiveFormsModule, MatInputModule,
    MatAutocompleteModule,
    ReactiveFormsModule, FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,],
  templateUrl: './permission-has-role.html',
  styleUrl: './permission-has-role.scss'
})
export class PermissionHasRole {
  usersService: UsersService = inject(UsersService);
    private readonly _formBuilder = inject(FormBuilder);
  common: Common = inject(Common)
  permissionsRole: any[] = [];
  permissions: any[] = [];
  allPermissions: any[] = [];
  userForm!: FormGroup
  roles: any[] = [];
  rolePrivileges: any[] = [];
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
  newRole = '';
  name?: string;
  existingPermissions: any[] = [];
  currentTime: string = '';
  isClockedIn: boolean = false;
  elapsedTimer: any;
  currentTimeTimer: any;
  timer: string = '00:00:00';
  private timerInterval: any;
  totalItems = 0;
  showClearButton = false;
  selectedRole: any = null;

  searchText: string = '';
  pageSize: number = 7;
  pageIndex: number = 0;

  showFilters: boolean = false

  selectedRoleId: any = null;


  ngOnInit() {
    this.details();
    this.getRoles();
    this.getPermissionDetail();
    this.allPermission();
    this.autoCompleteInput();
  }

  onRoleChange(event: any) {

    console.log(event);

    const req = {
      usersId: localStorage.getItem('userId'),
      roleId: event

    };
    console.log(req);





    this.usersService.getRoleIdHasPrivileges({ data: this.common.encryptData(req) }).subscribe({
      next: (res: any) => {

        const userData = this.common.decryptData({ data: res });
        console.log("OLDDD getRoleIdHasPrivileges:", userData);
        this.rolePrivileges = userData;
        if (this.rolePrivileges.length > 0) {
          this.getRoleByPrivileges(this.rolePrivileges);
        }

      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });


  }

  getRoleByPrivileges(rolePrivileges: any) {

    for (let perm of this.allPermissions) {
      for (let action of perm.actions) {
        const match = rolePrivileges.find((rp: any) =>
          rp.name === perm.name && rp.actions === action.action
        );
        action.isChecked = !!match;
      }
    }

  }

  submitPermissions() {
    localStorage.setItem('permissionsState', JSON.stringify(this.allPermissions));

    let deletedPermissionIds: number[] = []

    for (let prev of this.rolePrivileges) {
      console.log('🔍 Checking previous permission:', prev);
      let module = this.allPermissions.find(p => p.name === prev.name)
      if (!module) {
        console.log('❌ No matching module found for:', prev.name);
        continue;
      }

      if (module) {
        let currentAction = module.actions.find(
          (a: { action: string, isChecked: boolean }) => a.action === prev.actions
        );
        if (!currentAction) {
          console.log('❌ No matching action found for:', prev.actions);
          continue;
        }
        if (currentAction && currentAction.isChecked === false) {
          console.log('✅ Permission is unchecked. Will delete ID:', prev.id);
          deletedPermissionIds.push(prev.id)

        }
        else {
          console.log('ℹ️ Permission still checked:', prev.action);
        }

      }

    }
    console.log("Deleted permission IDs:", deletedPermissionIds);

    const selectedPermissions: { module: string, action: string }[] = [];
    this.allPermissions.forEach(x => {

      for (let ac of x.actions) {
        if (ac.isChecked) {
          selectedPermissions.push({ module: x.name, action: ac.action })
        }
      }


    })
    console.log(selectedPermissions);

    const req = {
      roleId: this.selectedRoleId,
      permissions: selectedPermissions
    };

    this.usersService.mapPermissionsToRole({ data: this.common.encryptData(req) }).subscribe(res => {
      const decrypted = this.common.decryptData(res);
      console.log('Saved!', decrypted);
      this.details()
    });
  }

  myControl = new FormControl('');
  options: string[] = ['One', 'Two', 'Three'];
  filteredOptions: Observable<string[]> | undefined;

  onSearchChange(): void {
    this.getRoles(this.searchText);
  }
  onSearchChanges(): void {
    this.getPermissionDetail(this.searchText);
  }

  fetchRoles(name: string): Observable<any[]> {
    const req = { name };
    return this.usersService.gettingRoles(req).pipe(
      catchError(() => of([]))
    );
  }

  fetchPermissions(name: string): Observable<any[]> {
    const req = {
      name,
      limit: 80,
      offset: 0,
    };

    const encrypted = this.common.encryptData(req);
    return this.usersService.getPermissionDetail({ data: encrypted }).pipe(
      map((res: any) => {
        const decrypted = this.common.decryptData({ data: res });
        console.log("Decrypted permissions:", decrypted);
        return decrypted;
      }),
      catchError(err => {
        console.error("Fetch permission error:", err);
        return of([]);
      })
    );
  }





  roleControl = new FormControl();
  permissionControl = new FormControl();

  filteredRoles!: Observable<any[]>;
  filteredPermissions!: Observable<any[]>;

  filter() {
    this.filteredOptions = this.myControl.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value || '')),
    );
  }





  getRoles(name?: string): void {

    const payload = {
      name: name || this.searchText || ''
    };
    if (name) payload.name = name;
    this.usersService.gettingRoles(payload).subscribe({
      next: (res) => {
        console.log("roles detaikl", res);
        this.roles = res;
      },
      error: (err) => {
        console.error('Error fetching book details:', err);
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
      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });
  }
  allPermission(searchText?: string) {

    const req = {
      name: this.name,
      limit: 80,
      offset: 0,
    };
    console.log(req);
    console.log(this.common.encryptData(req));


    this.usersService.allPermission({ data: this.common.encryptData(req) }).subscribe({
      next: (res: any) => {

        const userData = this.common.decryptData({ data: res });
        console.log("permission detail:", userData);
        this.allPermissions = userData;

        let groupPermissionArr: { name: any, actions: any }[] = []
        this.allPermissions.forEach(item => {
          if (!groupPermissionArr.find(f => f.name == item.name)) {
            groupPermissionArr.push({ name: item.name, actions: [] })
          }
          for (let gpa of groupPermissionArr) {
            if (gpa.name == item.name) {
              if (!gpa.actions.includes(item.actions)) {
                gpa.actions.push({ action: item.actions, isChecked: false })
              }
            }
          }
        })

        console.log(groupPermissionArr);
        this.allPermissions = groupPermissionArr
      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });
  }





  details() {

    const req = {
      name: this.newPermission,
      role_name: this.newRole,
      limit: 80,
      offset: 0,
    };
    console.log(req);
    console.log(this.common.encryptData(req));


    this.usersService.permissionAndRoleDetail({ data: this.common.encryptData(req) }).subscribe({
      next: (res: any) => {

        const userData = this.common.decryptData({ data: res });
        console.log("role has permission detail:", userData);
        this.permissionsRole = userData;
      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });
  }
  accessPrivileges(value: any, action: any) {

    let isList = value.actions.some((x: { isChecked: boolean }) => x.isChecked);
    for (let item of value.actions) {


      if (isList && item.action == 'list' && action.action != 'list') {
        item.isChecked = true
        localStorage.setItem('permissionsState', JSON.stringify(this.allPermissions));


      }
      if (action.action === 'list' && !action.isChecked) {
        item.isChecked = false
      }
    }

    if (!action.isChecked) {
      const req = {
        permissionId: value,
        roleId: this.selectedRoleId
      }

      console.log(req);



    } else {
      console.log("not working");
    }

  }



  // submitPermission() {
  //   const role = this.roles.find(r => r.name === this.roleControl.value);
  //   const permission = this.permissions.find(p => p.name === this.permissionControl.value);


  //   if (!role || !permission) return;






  //   const payload = {
  //     roles_id: role.id,
  //     permission_id: permission.id
  //   };

  //   console.log("dwwwwwwwwwwwwwwwwwwww", payload);


  //   const encryptedPayload = { data: this.common.encryptData(payload) };

  //   this.usersService.addRoleHasPermission(encryptedPayload).subscribe({
  //     next: (res) => {
  //       console.log('Permission & Role added:', res);
  //       this.details();
  //       this.matDialogRef.close();
  //     },
  //     error: (err) => {
  //       console.error('Error adding role/permission:', err);
  //     }
  //   });


  // }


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


  // start auto complete form input code 

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();

    return this.options.filter(option => option.toLowerCase().includes(filterValue));
  }

  autoCompleteInput() {

    this.filteredOptions = this.myControl.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value || '')),
    );
  }




  onUserSelected(event: MatAutocompleteSelectedEvent) {
    console.log("sssssssssssss", this.selectedRole);

    const selectedName = event.option.value;
    this.selectedRole = this.roles.find(role => role.name === selectedName);
    if (this.selectedRole) {
      this.searchText = this.selectedRole.name; // sets input value
      localStorage.setItem('selectedRole', JSON.stringify(this.selectedRole));
    }
  }
  // end auto complete form input code 

}
