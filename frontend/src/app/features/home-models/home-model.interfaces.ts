import {FileUploaded} from "../../shared/domain/file-uploaded";

export interface IOption {
    id: string;
    name: string;
    price: number;
    selected: boolean;
}

export interface IGroup {
    id: string;
    name: string;
}

export interface IVariable {
    id: string;
    name: string;
    options: IOption[];
    group: IGroup | null;
}

export interface IZone {
    id: string;
    name: string;
    variables: IVariable[];
    selected: boolean;
}

export interface IModel {
    id: string;
    name: string;
    configId: string | null;

    size?: number;
    price?: number;
    picture?: FileUploaded;
    description?: string;
    isActive:boolean;
    model3DConfigFiles: FileUploaded[];
    model3DVRFiles: FileUploaded[];

    zones: IZone[];
}
