import {Injectable, signal} from '@angular/core';
import {createClient, Session, SupabaseClient, User as SupabaseUser} from '@supabase/supabase-js';
import {environment} from "../../../../environments/environment";
import {
    AppRole,
    AppRoleType,
    normalizeAppRoles,
    PermissionsOperation,
    ProfileRoles,
} from "../app-permissions";
import {IUser, User} from "../../../features/users/user";

type SupabaseProfileRow = {
    username: string | null;
    given_name: string | null;
    family_name: string | null;
    role: string | null;
    created_at: string;
    updated_at: string | null;
};

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private supabase: SupabaseClient | null = null;
    private session: Session | null = null;
    private authUser: SupabaseUser | null = null;
    private apiUser = signal<User | null>(null);
    private readonly isSupabaseConfigured: boolean;

    constructor() {
        this.isSupabaseConfigured = !!(
            environment.auth.supabaseUrl?.trim() &&
            environment.auth.supabaseAnonKey?.trim()
        );

        if (this.isSupabaseConfigured) {
            this.supabase = createClient(
                environment.auth.supabaseUrl,
                environment.auth.supabaseAnonKey
            );
        }
    }

    public init(): Promise<boolean> {
        const supabase = this.supabase;
        if (!supabase) {
            this.session = null;
            this.authUser = null;
            return Promise.resolve(false);
        }

        return supabase.auth.getSession()
            .then(({data}) => {
                this.session = data.session ?? null;
                this.authUser = data.session?.user ?? null;

                supabase.auth.onAuthStateChange((_event, currentSession) => {
                    this.session = currentSession ?? null;
                    this.authUser = currentSession?.user ?? null;
                    if (!currentSession) {
                        this.setApiUser(null);
                    }
                });

                return this.isLoggedIn();
            });
    }

    public redirectToLogin(): void {
        window.location.href = '/auth/login';
    }

    public async logout(): Promise<void> {
        this.setApiUser(null);
        const supabase = this.supabase;
        if (!supabase) {
            window.location.href = environment.auth.postLogoutRedirectUri || '/auth/login';
            return;
        }
        await supabase.auth.signOut();
        window.location.href = environment.auth.postLogoutRedirectUri || '/auth/login';
    }

    public isLoggedIn(): Promise<boolean> {
        return Promise.resolve(!!this.session?.access_token);
    }

    public async getToken(): Promise<string | undefined> {
        const supabase = this.supabase;
        if (!supabase) {
            return undefined;
        }

        if (this.session?.access_token) {
            return this.session.access_token;
        }

        const {data} = await supabase.auth.getSession();
        this.session = data.session ?? null;
        this.authUser = data.session?.user ?? null;
        return this.session?.access_token;
    }

    public async signIn(email: string, password: string): Promise<void> {
        const supabase = this.supabase;
        if (!supabase) {
            throw new Error('Supabase is not configured.');
        }
        const {error} = await supabase.auth.signInWithPassword({email, password});
        if (error) {
            throw error;
        }
    }

    public async signUp(
        email: string,
        password: string,
        profile: {
            username: string;
            firstName: string;
            lastName: string;
            locale?: string;
            termsAcceptedAt: string;
            marketingOptIn: boolean;
        }
    ): Promise<void> {
        const supabase = this.supabase;
        if (!supabase) {
            throw new Error('Supabase is not configured.');
        }
        const {error} = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    username: profile.username,
                    first_name: profile.firstName,
                    last_name: profile.lastName,
                    locale: profile.locale ?? 'en',
                    terms_accepted_at: profile.termsAcceptedAt,
                    marketing_opt_in: profile.marketingOptIn,
                },
            },
        });
        if (error) {
            throw error;
        }
    }

    public async resetPassword(email: string): Promise<void> {
        const supabase = this.supabase;
        if (!supabase) {
            throw new Error('Supabase is not configured.');
        }

        const {error} = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${environment.auth.redirectUri}/auth/login`,
        });

        if (error) {
            throw error;
        }
    }

    /**
     * Current user from Supabase Auth + `public.profiles` (replaces REST `GET /users/me` when enabled).
     * `roles` is derived from `profiles.role` (`user` | `admin`).
     */
    public async fetchUserProfileFromSupabase(): Promise<User> {
        const supabase = this.supabase;
        if (!supabase) {
            throw new Error('Supabase is not configured.');
        }

        const {data: sessionData} = await supabase.auth.getSession();
        const su = sessionData.session?.user;
        if (!su) {
            throw new Error('Not signed in.');
        }

        const {data: row, error} = await supabase
            .from('profiles')
            .select('username, given_name, family_name, role, created_at, updated_at')
            .eq('id', su.id)
            .maybeSingle();

        if (error) {
            console.warn('profiles select failed', error);
            return this.buildUserFromSupabaseAuth(su, null);
        }

        return this.buildUserFromSupabaseAuth(su, row as SupabaseProfileRow | null);
    }

    private buildUserFromSupabaseAuth(su: SupabaseUser, row: SupabaseProfileRow | null): User {
        const meta = su.user_metadata ?? {};
        const username =
            (row?.username ?? meta['username'] ?? '').trim() ||
            (su.email?.split('@')[0] ?? '');
        const given = (row?.given_name ?? meta['first_name'] ?? '').trim();
        const family = (row?.family_name ?? meta['last_name'] ?? '').trim();
        const roleRaw = row?.role?.trim().toLowerCase();
        const role: 'admin' | 'user' = roleRaw === 'admin' ? 'admin' : 'user';

        const iUser: IUser = {
            id: su.id,
            createdAt: new Date(row?.created_at ?? su.created_at),
            updatedAt: row?.updated_at ? new Date(row.updated_at) : undefined,
            name: username,
            email: su.email ?? '',
            givenName: given,
            familyName: family,
            roles: [role],
            emailVerified: !!su.email_confirmed_at,
            configurations: [],
            profiles: username ? {username} : undefined,
        };
        return new User(iUser);
    }

    /** Raw role strings from the API (e.g. JWT / `/users/me`). */
    public getUserRoles(): string[] | undefined {
        return this.apiUser()?.roles;
    }

    /**
     * Normalized {@link AppRole} list for the signed-in API user.
     * Defaults to `[user]` when the user is loaded but the API sent no roles.
     */
    public getAppRoles(): AppRoleType[] {
        const user = this.apiUser();
        if (!user) {
            return [];
        }
        const normalized = normalizeAppRoles(user.roles);
        const set = new Set<AppRoleType>(
            normalized.length > 0 ? normalized : [AppRole.USER]
        );
        if (set.has(AppRole.ADMIN)) {
            set.add(AppRole.USER);
        }
        return [...set];
    }

    public isAdmin(): boolean {
        return this.getAppRoles().includes(AppRole.ADMIN);
    }

    public hasRole(role: AppRoleType | ProfileRoles): boolean {
        return this.getAppRoles().includes(role as AppRoleType);
    }

    public hasRoles(
        roles: AppRoleType[],
        operation: PermissionsOperation
    ): boolean {
        if (operation === 'and') {
            return roles.every((r) => this.hasRole(r));
        }
        return roles.some((r) => this.hasRole(r));
    }


    getApiUser(): User | null {
        return this.apiUser();
    }

    setApiUser(user: User | null): void {
        this.apiUser.set(user);
    }

}
