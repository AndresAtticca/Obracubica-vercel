/**
 * Canonical application roles. API may still send legacy names; use {@link normalizeAppRole}.
 */
export const AppRole = {
    USER: 'user',
    ADMIN: 'admin',
} as const;

export type AppRoleType = (typeof AppRole)[keyof typeof AppRole];

export type PermissionsOperation = 'and' | 'or';

/** @deprecated Use AppRole — kept for gradual migration */
export const AppPermissions = {
    STANDARD: 'standard',
    BACKOFFICE: 'backoffice',
} as const;

/** @deprecated Use AppRoleType */
export type ProfileRoles = AppRoleType;

const LEGACY_TO_APP_ROLE: Record<string, AppRoleType> = {
    // new
    user: AppRole.USER,
    admin: AppRole.ADMIN,
    // legacy from older API
    standard: AppRole.USER,
    backoffice: AppRole.ADMIN,
    administrator: AppRole.ADMIN,
};

/**
 * Maps a single role string from JWT/API to {@link AppRole}. Case-insensitive.
 */
export function normalizeAppRole(raw: string | null | undefined): AppRoleType | null {
    if (raw == null || raw === '') {
        return null;
    }
    const key = raw.trim().toLowerCase();
    return LEGACY_TO_APP_ROLE[key] ?? null;
}

/**
 * Normalizes an API role list to unique {@link AppRole} values.
 * Unknown tokens are skipped.
 */
export function normalizeAppRoles(roles: string[] | null | undefined): AppRoleType[] {
    if (!roles?.length) {
        return [];
    }
    const out = new Set<AppRoleType>();
    for (const r of roles) {
        const n = normalizeAppRole(r);
        if (n) {
            out.add(n);
        }
    }
    return [...out];
}
