import {Component, OnInit, ViewEncapsulation, signal, effect, OnDestroy} from '@angular/core';
import {ButtonModule} from 'primeng/button';
import {MenuModule} from 'primeng/menu';
import {MenuItem} from 'primeng/api';
import {AuthService} from "../../shared/auth/services/auth.service";
import {CommonModule} from '@angular/common';
import {User} from '../../features/users/user';
import {NavigationEnd, Router} from "@angular/router";
import {filter, Subscription} from "rxjs";

@Component({
    selector: 'app-topbar',
    templateUrl: './topbar.component.html',
    styleUrls: ['./topbar.component.css'],
    standalone: true,
    imports: [
        ButtonModule,
        MenuModule,
        CommonModule
    ],
    encapsulation: ViewEncapsulation.None
})
export class TopbarComponent implements OnInit, OnDestroy {
    menuItems: MenuItem[] = [];
    showMenu = false;
    user = signal<User | null>(null);

    private routerSubscription: Subscription | undefined;
    public section: 'backoffice' | 'home' = 'home';

    constructor(private authService: AuthService,
                private router: Router) {

        this.routerSubscription = this.router.events.pipe(
            filter((event): event is NavigationEnd => event instanceof NavigationEnd)
        ).subscribe((event: NavigationEnd) => {
            if (event.urlAfterRedirects.startsWith('/admin')) {
                this.section = 'backoffice';
            } else {
                this.section = 'home';
            }
        });


        effect(() => {
            const apiUser = this.authService.getApiUser();
            if (apiUser !== this.user()) {
                this.user.set(apiUser);
            }
        });
    }

    ngOnInit() {
        this.user.set(this.authService.getApiUser());

        this.menuItems = [
            {
                label: 'Logout',
                icon: 'pi pi-sign-out',
                command: () => this.logout()
            }
        ];
    }

    getUserInitials(): string {
        const currentUser = this.user();
        if (currentUser) {
            const un = currentUser.getUsername();
            if (un) {
                return un.charAt(0).toUpperCase();
            }

            const firstInitial = currentUser.givenName && currentUser.givenName.length > 0
                ? currentUser.givenName.charAt(0)
                : '';

            const lastInitial = currentUser.familyName && currentUser.familyName.length > 0
                ? currentUser.familyName.charAt(0)
                : '';

            if (firstInitial || lastInitial) {
                return (firstInitial + lastInitial).toUpperCase();
            }

            if (currentUser.email && currentUser.email.length > 0) {
                return currentUser.email.charAt(0).toUpperCase();
            }
        }

        return 'U';
    }

    get hasAdminAccess(): boolean {
        return this.authService.isAdmin();
    }

    /** Label next to avatar: `profiles.username`, then full name, then email. */
    getUserDisplayName(): string {
        const currentUser = this.user();
        if (currentUser) {
            const username = currentUser.getUsername();
            if (username) {
                return username;
            }
            const full = currentUser.getFullName()?.trim();
            if (full) {
                return full;
            }
            if (currentUser.email?.trim()) {
                return currentUser.email.trim();
            }
        }

        return 'Username';
    }

    toggleMenu(event: Event) {
        this.showMenu = !this.showMenu;
        event.stopPropagation();

        if (this.showMenu) {
            setTimeout(() => {
                window.addEventListener('click', this.closeMenu);
            }, 0);
        }
    }

    closeMenu = () => {
        this.showMenu = false;
        window.removeEventListener('click', this.closeMenu);
    }

    logout() {
        this.authService.logout();
    }

    navigateToBackOffice() {
        this.router.navigate(['/admin']);
    }

    navigateToHome() {
        this.router.navigate(['/']);
    }

    ngOnDestroy(): void {
        if (this.routerSubscription) {
            this.routerSubscription.unsubscribe();
        }
    }
} 
