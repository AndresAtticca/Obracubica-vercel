import {ResolveFn} from "@angular/router";
import {inject} from "@angular/core";
import {AuthService} from "./services/auth.service";
import {AppRole} from "./app-permissions";

export const authRedirectResolver: ResolveFn<string> = () => {
    const authService = inject(AuthService);
    const roles = authService.getAppRoles();
    if (roles.includes(AppRole.USER) || roles.includes(AppRole.ADMIN)) {
        return "";
    }
    return "not-found";
};
