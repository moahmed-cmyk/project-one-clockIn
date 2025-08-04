import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { UserState } from '../service/user-state';
import { Common } from '../service/common';
import { UsersService } from '../service/users-service';
import { environment } from '../../environments/environment';
import { NavigationEnd, Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-side-menu',
  imports: [MatCardModule, MatIcon, CommonModule, RouterLink],
  templateUrl: './side-menu.html',
  styleUrl: './side-menu.scss'
})
export class SideMenu {

  profileImage: any;
  username = 'John Doe';
  users: any;
  user: any;
  public usersService = inject(UsersService);
  public common = inject(Common)
  public userState = inject(UserState);
  public router = inject(Router);
  restBaseUrl = environment.RESTBASEURL;
  permissions: any[] = [];
  userPermissions: any[] = [];
  userRole: string = '';
  isViewAttendanceAllowed: boolean = false;
  isViewEmployeeDetailAllowed: boolean = false;



  ngOnInit() {

    this.getUser();
    this.userPermission();
    this.pageActive();
    this.reloadActive();

  }

  showEmployeeDetailList: boolean = this.common.checkPrivileges('employee_detail list')
  showEmployeeDetailCreate: boolean = this.common.checkPrivileges('employee_detail create')
  showEmployeeDetailUpdate: boolean = this.common.checkPrivileges('employee_detail update')
  showEmployeeDetailDelete: boolean = this.common.checkPrivileges('employee_detail delete')

  showEmployeeAttendanceList: boolean = this.common.checkPrivileges('employee_Attendance list')
  showEmployeeAttendanceCreate: boolean = this.common.checkPrivileges('employee_Attendance create')
  showEmployeeAttendanceUpdate: boolean = this.common.checkPrivileges('employee_Attendance update')
  showEmployeeAttendanceDelete: boolean = this.common.checkPrivileges('employee_Attendance delete')

  showUserAttendanceList: boolean = this.common.checkPrivileges('user_Attendance list')
  showUserAttendanceCreate: boolean = this.common.checkPrivileges('user_Attendance create')
  showUserAttendanceUpdate: boolean = this.common.checkPrivileges('user_Attendance update')
  showUserAttendanceDelete: boolean = this.common.checkPrivileges('user_Attendance delete')

  showRoleList: boolean = this.common.checkPrivileges('roles list')
  showRoleCreate: boolean = this.common.checkPrivileges('roles create')
  showRoleUpdate: boolean = this.common.checkPrivileges('roles update')
  showRoleCDelete: boolean = this.common.checkPrivileges('roles delete')

  showPermissionList: boolean = this.common.checkPrivileges('permission list')
  showPermissionCreate: boolean = this.common.checkPrivileges('permission create')
  showPermissionUpdate: boolean = this.common.checkPrivileges('permission update')
  showPermissionDelete: boolean = this.common.checkPrivileges('permission delete')

  // employeeAttendanceListPrivileges: boolean = this.common.checkPrivileges('employee_Attendance list')
  // userAttendanceListPrivileges: boolean = this.common.checkPrivileges('user_Attendance')
  // rolesPrivileges: boolean = this.common.checkPrivileges('roles')
  // permissionPrivileges: boolean = this.common.checkPrivileges('permission')

  pageActive() {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        if (this.router.url.includes('/employee-page')) {
          this.activeTab = 'userAttendance';
        }
      }
    });
  }

  reloadActive() {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const url = this.router.url;

        if (url.includes('/employee-detail')) {
          this.activeTab = 'dashboard';
        } else if (url.includes('/employee-attendance-page')) {
          this.activeTab = 'attendance';
        } else if (url.includes('/employee-page')) {
          this.activeTab = 'userAttendance';
        } else if (url.includes('/permission')) {
          this.activeTab = 'permission';
        }
      }
    });
  }

  getUser() {
    const req = { userId: localStorage.getItem('userId') };
    console.log(req);

    this.usersService.getUsersById({ data: this.common.encryptData(req) }).subscribe({
      next: (res: any) => {
        const userData = this.common.decryptData({ data: res });
        console.log(" side User detail:", userData);

        this.users = userData;
        this.profileImage = this.restBaseUrl + this.users.profile_picture
        console.log(this.profileImage);
      },
      error: (err) => {
        console.error('Failed to fetch user detail', err);
      }
    });
  }


  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.profileImage = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }
  activeTab: string = 'permissionRole';

  setActive(tab: string) {
    this.activeTab = tab;
  }

  logOut() {
    localStorage.removeItem('userLoginDetail')
    this.router.navigate(['/login'])
  }


  checkPermission() {

    let role = localStorage.getItem('userRole');
    let permissions = JSON.parse(localStorage.getItem('userPermissions') || '[]');

    for (let perm of permissions) {
      if (perm.role_name === role && perm.permission_name === 'view_employee_attendance') {
        this.isViewAttendanceAllowed = true;
      }
      if (perm.role_name === role && perm.permission_name === 'view_employee_details') {
        this.isViewEmployeeDetailAllowed = true;
      }
    }
  }

  userPermission() {
    const storedPermissions = localStorage.getItem('userPermissions');
    this.userPermissions = storedPermissions ? JSON.parse(storedPermissions) : [];

    this.userRole = localStorage.getItem('userRole') || '';
  }

  hasPermission(permissionName: string): boolean {
    if (this.userRole === 'admin') {
      return true;
    }

    return this.userPermissions?.some(
      (perm: any) =>
        perm.role_name === this.userRole && perm.permission_name === permissionName
    );
  }
}


