import {Component, OnInit, signal} from '@angular/core';
import {Menu} from "primeng/menu";
import {MenuItem, PrimeTemplate} from "primeng/api";
import {Ripple} from "primeng/ripple";
import {Sidebar} from "primeng/sidebar";
import {TitleCasePipe} from "@angular/common";
import {TranslatePipe, TranslateService} from "@ngx-translate/core";
import {BreakpointObserver} from "@angular/cdk/layout";
import {RouterLink, RouterLinkActive} from "@angular/router";


export interface NavItem {
    routerLink: string;
    icon: string;
    name: string;
}

@Component({
    selector: 'app-admin-sidebar',
    imports: [
        RouterLink,
        RouterLinkActive
    ],
    templateUrl: './admin-sidebar.component.html',
    styleUrl: './admin-sidebar.component.css'
})
export class AdminSidebarComponent {
    public navItems: NavItem[] = [
        {
            routerLink: '/admin/models',
            icon: 'pi-th-large',
            name: 'Modelos'
        },
        {
            routerLink: '/admin/zones',
            icon: 'pi-map-marker',
            name: 'Zonas'
        },
        {
            routerLink: '/admin/variables',
            icon: 'pi-sliders-h',
            name: 'Variables'
        },
        {
            routerLink: '/admin/users',
            icon: 'pi-users',
            name: 'Usuarios'
        }
    ];
}
