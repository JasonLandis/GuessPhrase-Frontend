import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/auth/login/login.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { FriendsComponent } from './components/profile/friends/friends.component';
import { SettingsComponent } from './components/profile/settings/settings.component';
import { StatsComponent } from './components/profile/stats/stats.component';
import { NotFoundComponent } from './components/notfound/notfound.component';

export const routes: Routes = [
  { path: '', component: HomeComponent }, // Takes in 2 query parameters:
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'friends', component: FriendsComponent },
  { path: 'settings', component: SettingsComponent },
  { path: 'stats', component: StatsComponent },
  { path: '**', component: NotFoundComponent },
];
