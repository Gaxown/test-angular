import {Routes} from '@angular/router';
import {LoginComponent} from './components/login.component/login.component';
import {RegisterComponent} from './components/register.component/register.component';
import {PendingApprovalComponent} from './components/pending-approval/pending-approval.component';


export const authRoutes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'register',
    component: RegisterComponent
  },
  {
    path: 'pending-approval',
    component: PendingApprovalComponent
  }
]
