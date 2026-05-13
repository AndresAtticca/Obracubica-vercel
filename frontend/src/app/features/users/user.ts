import {Entity, IEntity} from "../../shared/domain/entity";
import {IUserHomeConfiguration, UserHomeConfiguration} from "../home-models/home-model";

export interface IUserProfiles {
    username?: string;
}

export interface IUser extends IEntity {
    name: string;
    email: string;
    givenName: string;
    familyName: string;
    roles: string[];
    emailVerified: boolean;
    configurations: IUserHomeConfiguration[];
    profiles?: IUserProfiles;
}

export class User extends Entity implements IUser {
    name: string;
    email: string;
    givenName: string;
    familyName: string;
    roles: string[];
    emailVerified: boolean;
    configurations: UserHomeConfiguration[] = [];
    profiles?: IUserProfiles;

    constructor(data: IUser) {
        super(data);
        this.name = data.name;
        this.email = data.email;
        this.givenName = data.givenName;
        this.familyName = data.familyName;
        this.roles = data.roles;
        this.emailVerified = data.emailVerified;
        this.profiles = data.profiles;
    }

    /** API / Supabase: `profiles.username`, then legacy `name`. */
    getUsername(): string {
        const fromProfiles = this.profiles?.username?.trim();
        if (fromProfiles) {
            return fromProfiles;
        }
        return this.name?.trim() ?? '';
    }

    getFullName() {
        return `${this.givenName} ${this.familyName}`;
    }

    addConfigurations(configurations: UserHomeConfiguration[]) {
        this.configurations = configurations;
    }
}
