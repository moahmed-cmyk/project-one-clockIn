import { Routes } from '@angular/router';
import { EmployeePage } from './employee-page/employee-page';
import { AdminPage } from './admin-page/admin-page';
import { RegisterPage } from './register-page/register-page';
import { LoginPage } from './login-page/login-page';
import { EmployeeDetails } from './employee-details/employee-details';
import { EmptyPage } from './empty-page/empty-page';
import { Roles } from './roles/roles';
import { PermissionPage } from './permission-page/permission-page';
import { PermissionHasRole } from './permission-has-role/permission-has-role';

export const routes: Routes = [
    {path:"employee-page",component:EmployeePage },
    {path:"",component:LoginPage},
    {path:"login",component:LoginPage},
    {path:"employee-detail",component:EmployeeDetails},
    {path:"employee-attendance-page",component:AdminPage },
    {path:"admin-page",component:AdminPage },
    {path:"register",component:RegisterPage, },
    {path:"empty-page",component:EmptyPage, },
    {path:"unauthorized",component:EmptyPage , },   
    {path:"roles-page",component:Roles },
    {path:"permission-page",component:PermissionPage },
    {path:"permissionAndRole",component:PermissionHasRole },

];
