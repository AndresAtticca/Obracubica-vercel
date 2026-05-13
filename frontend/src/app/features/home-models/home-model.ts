import {
    IOption,
    IGroup,
    IVariable,
    IZone,
    IModel
} from './home-model.interfaces';
import {FileUploaded} from "../../shared/domain/file-uploaded";
import {ISaveConfigNestedRequest, IVariableSelection, IZoneSelection} from "../../shared/api/api.home-model.service";

export class Option implements IOption {
    constructor(
        public id: string,
        public name: string,
        public price: number,
        public selected: boolean = false
    ) {
    }

    static fromJson(json: any): Option {
        return new Option(
            json.id,
            json.name,
            json.price,
            json.selected || false
        );
    }

    toJson(): any {
        return {
            id: this.id,
            name: this.name,
            price: this.price,
            selected: this.selected
        };
    }
}

export class Group implements IGroup {
    constructor(
        public id: string,
        public name: string
    ) {
    }

    static fromJson(json: any): Group | null {
        if (!json) return null;
        return new Group(json.id, json.name);
    }

    toJson(): any {
        return {
            id: this.id,
            name: this.name
        };
    }
}

export class Variable implements IVariable {
    constructor(
        public id: string,
        public name: string,
        public options: Option[],
        public group: Group | null = null
    ) {
    }

    static fromJson(json: any): Variable {
        const options = json.options.map((opt: any) => Option.fromJson(opt));
        const group = Group.fromJson(json.group);

        return new Variable(
            json.id,
            json.name,
            options,
            group
        );
    }

    toJson(): any {
        return {
            id: this.id,
            name: this.name,
            options: this.options.map(opt => opt.toJson()),
            group: this.group?.toJson() || null
        };
    }
}

export class Zone implements IZone {
    constructor(
        public id: string,
        public name: string,
        public variables: Variable[],
        public selected: boolean = false
    ) {
    }

    static fromJson(json: any): Zone {
        const variables = json.variables.map((variable: any) => Variable.fromJson(variable));

        return new Zone(
            json.id,
            json.name,
            variables,
            json.selected || false
        );
    }

    toJson(): any {
        return {
            id: this.id,
            name: this.name,
            variables: this.variables.map(variable => variable.toJson()),
            selected: this.selected
        };
    }
}

export class Model implements IModel {
    constructor(
        public id: string,
        public name: string,
        public configId: string | null = null,
        public model3DConfigFiles: FileUploaded[],
        public model3DVRFiles: FileUploaded[],
        public isActive: boolean,
        public size?: number,
        public price?: number,
        public picture?: FileUploaded,
        public description?: string,
        public zones: Zone[] = []
    ) {
    }

    static fromJson(json: any): Model {
        const zones = json.zones ? json.zones.map((zone: any) => Zone.fromJson(zone)) : undefined;

        return new Model(
            json.id,
            json.name,
            json.configId || null,
            json.model3DConfigFiles || [],
            json.model3DVRFiles || [],
            json.isActive,
            json.size,
            json.price,
            json.picture,
            json.description,
            zones
        );
    }

    toJson(): any {
        return {
            id: this.id,
            name: this.name,
            configId: this.configId,
            model3DConfigFiles: this.model3DConfigFiles,
            model3DVRFiles: this.model3DVRFiles,
            isActive: this.isActive,
            size: this.size,
            price: this.price,
            picture: this.picture,
            description: this.description,
            zones: this.zones?.map(zone => zone.toJson()) || null
        };
    }

    get sizeInM2(): string {
        return this.size + " m2";
    }

    // Helper methods
    get isDetailLoaded(): boolean {
        return this.zones !== undefined;
    }

    get isListModel(): boolean {
        return this.zones === undefined;
    }
}

export interface IUserHomeConfiguration {
    id: string,
    name: string,
    modelId: string,
    modelName?: string
}

export class UserHomeConfiguration implements IUserHomeConfiguration {
    constructor(public id: string,
                public name: string,
                public modelId: string,
                public modelName?:string) {
    }

    static fromJson(json: any): UserHomeConfiguration {
        return new UserHomeConfiguration(json.id, json.name, json.modelId, json.modelName);
    }

    toJson(): any {
        return {
            id: this.id,
            name: this.name,
            modelId: this.modelId,
            modelName: this.modelName
        };
    }
}


export class ConfigMapper {

    public static fromModel(model: Model): ISaveConfigNestedRequest {
        if (!model || !model.zones) {
            return {zones: []};
        }

        const selectedZoneSelections = model.zones
            .map((zone: Zone): IZoneSelection | null => {

                const selectedVariableSelections = zone.variables
                    .map((variable: Variable): IVariableSelection | null => {

                        const selectedOptionIds = variable.options
                            .filter(option => option.selected)
                            .map(option => option.id);

                        if (selectedOptionIds.length > 0) {
                            return {
                                id: variable.id,
                                options: selectedOptionIds
                            };
                        }

                        return null;
                    })
                    .filter((variableSelection)
                        : variableSelection is IVariableSelection => variableSelection !== null);
                if (selectedVariableSelections.length > 0) {
                    return {
                        id: zone.id,
                        variables: selectedVariableSelections
                    };
                }

                return null;
            })
            .filter((zoneSelection): zoneSelection is IZoneSelection => zoneSelection !== null);

        return {
            zones: selectedZoneSelections
        };
    }
}
