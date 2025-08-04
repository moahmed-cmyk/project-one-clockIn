import { Component } from '@angular/core';
import { SideMenu } from './side-menu/side-menu';
import { AdminPage } from "./admin-page/admin-page";
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { LoginPage } from './login-page/login-page';
import { filter } from 'rxjs';
import { CommonModule } from '@angular/common';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SideMenu, CommonModule, CommonModule,MatProgressSpinnerModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {






  isAuthRoute = false;

  constructor(private router: Router) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        // Define routes where side menu should be hidden
        const hiddenRoutes = ['/', '/login', '/register'];
        this.isAuthRoute = hiddenRoutes.includes(event.urlAfterRedirects);
      });

  }




}
