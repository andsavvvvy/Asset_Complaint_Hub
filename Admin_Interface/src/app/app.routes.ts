import { Routes } from '@angular/router';

import { AdminLoginComponent } from './admin/auth/admin-login/admin-login.component';

import { ComplaintsDashboardComponent } from './admin/dashboard/complaints-dashboard/complaints-dashboard.component';
import { StatsDashboardComponent } from './admin/dashboard/stats-dashboard/stats-dashboard.component';
import { PendingAccountsDashboardComponent } from './admin/dashboard/pending-accounts-dashboard/pending-accounts-dashboard.component';
import { EmployeesDashboardComponent } from './admin/dashboard/employees-dashboard/employees-dashboard.component';

import { DepartmentFormComponent } from './admin/departments/department-form/department-form.component';
import { DepartmentDetailsComponent } from './admin/departments/department-details/department-details.component';

import { AssetFormComponent } from './admin/assets/asset-form/asset-form.component';
import { AssetDetailsComponent } from './admin/assets/asset-details/asset-details.component';

import { ComplaintDetailsComponent } from './admin/complaints/complaint-details/complaint-details.component';

import { EmployeeDetailsComponent } from './admin/employees/employee-details/employee-details.component';

export const routes: Routes = [

    { path: 'login', component: AdminLoginComponent },

    { path: 'admin/dashboard/complaints', component: ComplaintsDashboardComponent },
    { path: 'admin/dashboard/stats', component: StatsDashboardComponent },
    { path: 'admin/dashboard/pending-accounts', component: PendingAccountsDashboardComponent },
    { path: 'admin/dashboard/employees', component: EmployeesDashboardComponent },

    { path: 'admin/departments/form', component: DepartmentFormComponent },
    { path: 'admin/departments/form/:id', component: DepartmentFormComponent },
    { path: 'admin/departments/details/:id', component: DepartmentDetailsComponent },

    { path: 'admin/assets/form', component: AssetFormComponent },
    { path: 'admin/assets/form/:id', component: AssetFormComponent },
    { path: 'admin/assets/details/:id', component: AssetDetailsComponent },

    { path: 'admin/complaints/details/:id', component: ComplaintDetailsComponent },

    { path: 'admin/employees/details/:id', component: EmployeeDetailsComponent },

    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: '**', redirectTo: 'login' }
];
