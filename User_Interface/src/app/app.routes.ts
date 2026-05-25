import { Routes } from '@angular/router';

import { UserLoginComponent } from './user/auth/user-login/user-login.component';
import { UserRegisterComponent } from './user/auth/user-register/user-register.component';
import { PendingAccountComponent } from './user/auth/pending-account/pending-account.component';

import { AssetsDashboardComponent } from './user/dashboards/assets-dashboard/assets-dashboard.component';
import { ComplaintsDashboardComponent } from './user/dashboards/complaints-dashboard/complaints-dashboard.component';

import { ComplaintDetailsComponent } from './user/complaints/complaint-details/complaint-details.component';
import { NewComplaintComponent } from './user/complaints/new-complaint/new-complaint.component';

import { ProfileDetailsComponent } from './user/profile/profile-details/profile-details.component';
import { ProfileEditComponent } from './user/profile/profile-edit/profile-edit.component';

export const routes: Routes = [
    { path: 'login', component: UserLoginComponent },
    { path: 'register', component: UserRegisterComponent },
    { path: 'pending', component: PendingAccountComponent },
    { path: 'pending/:identifier', component: PendingAccountComponent },

    { path: 'assets', component: AssetsDashboardComponent },
    { path: 'complaints', component: ComplaintsDashboardComponent },
    { path: 'complaints/new', component: NewComplaintComponent },
    { path: 'complaints/new/:assetId', component: NewComplaintComponent },
    { path: 'complaints/details/:id', component: ComplaintDetailsComponent },

    { path: 'profile', component: ProfileDetailsComponent },
    { path: 'profile/edit', component: ProfileEditComponent },

    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: '**', redirectTo: 'login' }
];
