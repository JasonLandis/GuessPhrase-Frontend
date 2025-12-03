import { Routes, Router } from '@angular/router';
import { inject } from '@angular/core';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/auth/login/login.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { VerifyEmailComponent } from './components/auth/verifyemail/verifyemail.component';
import { ResetPasswordComponent } from './components/auth/resetpassword/resetpassword.component';
import { PhraseManagementComponent } from './components/profile/phrasemanagement/phrasemanagement.component';
import { SettingsComponent } from './components/profile/settings/settings.component';
import { StatsComponent } from './components/profile/stats/stats.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'verify-email', component: VerifyEmailComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'phrase-management', component: PhraseManagementComponent },
  { path: 'settings', component: SettingsComponent },
  { path: 'stats', component: StatsComponent },
  {
    path: '**',
    component: HomeComponent,
    resolve: {
      clean: () => inject(Router).navigate(['/'], { replaceUrl: true }),
    },
  },
];
