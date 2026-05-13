import {Component, OnInit} from '@angular/core';
import {PrimeNG} from 'primeng/config';
import {RouterOutlet} from '@angular/router';
import {TopbarComponent} from "../topbar/topbar.component";
import {AuthService} from "../../shared/auth/services/auth.service";

@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet,
    TopbarComponent
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css',
  standalone: true,
})
export class MainLayoutComponent implements OnInit {
  constructor(private primeng: PrimeNG,
              private authService: AuthService) {}

  ngOnInit() {
    this.primeng.ripple.set(true);
  }

  logout() {
      this.authService.logout();
  }
}
