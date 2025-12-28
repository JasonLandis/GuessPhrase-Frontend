import { Routes, Router } from '@angular/router';
import { inject } from '@angular/core';
import { authGuard } from './utils/authGuard';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/auth/login/login.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { VerifyEmailComponent } from './components/auth/verifyemail/verifyemail.component';
import { ResetPasswordComponent } from './components/auth/resetpassword/resetpassword.component';
import { StatsComponent } from './components/profile/stats/stats.component';
import { FriendsComponent } from './components/profile/friends/friends.component';
import { PhraseManagementComponent } from './components/profile/phrasemanagement/phrasemanagement.component';
import { SettingsComponent } from './components/profile/settings/settings.component';
import { HowToPlayComponent } from './components/layout/footer/howtoplay/howtoplay.component';
import { TermsOfServiceComponent } from './components/layout/footer/policies/termsofservice/termsofservice.component';
import { SecurityPolicyComponent } from './components/layout/footer/policies/securitypolicy/securitypolicy.component';
import { PrivacyPolicyComponent } from './components/layout/footer/policies/privacypolicy/privacypolicy.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'GuessPhrase | A word puzzle game' },
  { path: 'login', component: LoginComponent, title: 'Login | GuessPhrase' },
  { path: 'register', component: RegisterComponent, title: 'Register | GuessPhrase' },
  { path: 'verify-email', component: VerifyEmailComponent, title: 'Verify Email | GuessPhrase' },
  { path: 'reset-password', component: ResetPasswordComponent, title: 'Reset Password | GuessPhrase' },
  { path: 'stats', component: StatsComponent, canActivate: [authGuard], title: 'User Stats | GuessPhrase' },
  { path: 'friends', component: FriendsComponent, canActivate: [authGuard], title: 'Friends | GuessPhrase' },
  { path: 'phrase-management', component: PhraseManagementComponent, canActivate: [authGuard], title: 'Phrase Management | GuessPhrase' },
  { path: 'settings', component: SettingsComponent, canActivate: [authGuard], title: 'Account Settings | GuessPhrase' },
  { path: 'how-to-play', component: HowToPlayComponent, title: 'How to Play | GuessPhrase' },
  { path: 'terms-of-service', component: TermsOfServiceComponent, title: 'Terms of Service | GuessPhrase' },
  { path: 'security-policy', component: SecurityPolicyComponent, title: 'Security Policy | GuessPhrase' },
  { path: 'privacy-policy', component: PrivacyPolicyComponent, title: 'Privacy Policy | GuessPhrase' },
  {
    path: '**',
    component: HomeComponent,
    resolve: {
      clean: () => inject(Router).navigate(['/'], { replaceUrl: true }),
    },
  },
];
