import {
    APP_INITIALIZER,
    ApplicationConfig,
    importProvidersFrom,
    LOCALE_ID,
    provideZoneChangeDetection
} from '@angular/core';
import {provideRouter} from '@angular/router';
import {routes} from './app.routes';
import {provideAnimationsAsync} from '@angular/platform-browser/animations/async';
import {providePrimeNG} from 'primeng/config';
import Aura from '@primeng/themes/aura';
import {HttpClient, provideHttpClient, withFetch} from "@angular/common/http";
import {ConfirmationService} from "primeng/api";
import {registerLocaleData} from "@angular/common";
import {TranslateHttpLoader} from "@ngx-translate/http-loader";
import localeEs from '@angular/common/locales/es';
import {AuthService} from "./shared/auth/services/auth.service";
import {TranslateLoader, TranslateModule } from "@ngx-translate/core";
import {ApiUsersService} from "./shared/api/api.users.service";
import {firstValueFrom} from "rxjs";

export function httpLoaderFactory(http: HttpClient) {
    return new TranslateHttpLoader(http, './i18n/', '.json');
}


export function appInitializer(
    authService: AuthService,
    apiUsersService: ApiUsersService
): () => Promise<any> {
    return async () => {
        try {
            const loggedIn = await authService.init();
            if (loggedIn) {
                const user = await firstValueFrom(apiUsersService.getMe());
                authService.setApiUser(user);
            }
        } catch (error) {
            console.error('Error en la inicialización de la app:', error);
            return Promise.resolve();
        }
    };
}

registerLocaleData(localeEs, 'es-ES');

export const appConfig: ApplicationConfig = {
    providers: [
        provideZoneChangeDetection({eventCoalescing: true}),
        provideRouter(routes),
        provideHttpClient(withFetch()),
        provideAnimationsAsync(),
        providePrimeNG({
            theme: {
                preset: Aura,
                options: {
                    prefix: 'p',
                    darkModeSelector: '.my-app-dark',
                    cssLayer: {
                        name: 'primeng',
                        order: 'tailwind-base, primeng, tailwind-utilities'
                    }
                }
            },
            ripple: true,
            inputVariant: 'filled'
        }),
        {
            provide: APP_INITIALIZER,
            useFactory: appInitializer,
            deps: [AuthService, ApiUsersService],
            multi: true,
        },
        importProvidersFrom(
            TranslateModule.forRoot({
                loader: {
                    provide: TranslateLoader,
                    useFactory: httpLoaderFactory,
                    deps: [HttpClient],
                },
            })
        ),
        { provide: LOCALE_ID, useValue: 'es-ES' },
        ConfirmationService,
    ],
};
