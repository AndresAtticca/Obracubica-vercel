import {CanActivateFn, Router} from "@angular/router";
import {inject} from "@angular/core";
import {AuthService} from "./services/auth.service";
import {AppRoleType} from "./app-permissions";

export const roleGuard: CanActivateFn = async (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const loggedIn = await authService.isLoggedIn();
    if (!loggedIn) {
        router.navigate(["/auth/login"], {queryParams: {returnUrl: state.url}});
        return false;
    }

    const expectedRoles = route.data["roles"] as AppRoleType[] | undefined;
    if (!expectedRoles?.length) {
        return true;
    }

    const userRoles = authService.getAppRoles();
    if (expectedRoles.some((role) => userRoles.includes(role))) {
        return true;
    }

    router.navigate(["/home"]);
    return false;
};
