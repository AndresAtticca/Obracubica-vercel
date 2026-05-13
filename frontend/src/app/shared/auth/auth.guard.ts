import {CanActivateFn, Router} from "@angular/router";
import {inject} from "@angular/core";
import {AuthService} from "./services/auth.service";

export const authGuard: CanActivateFn = async (_route, state): Promise<boolean> => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const loggedIn = await authService.isLoggedIn();

    if (!loggedIn) {
        router.navigate(['/auth/login'], {queryParams: {returnUrl: state.url}});
        return false;
    }

    return true;
};
