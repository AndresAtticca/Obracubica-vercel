import { Component } from '@angular/core';
import {RouterOutlet} from "@angular/router";
import {TopbarComponent} from "../topbar/topbar.component";
import {AdminSidebarComponent} from "../admin-sidebar/admin-sidebar.component";


@Component({
  selector: 'app-admin-layout',
    imports: [
        RouterOutlet,
        TopbarComponent,
        AdminSidebarComponent
    ],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent {


}
