import {Entity, IEntity} from "./entity";

export interface IFileUploaded extends IEntity {
    name: string;
    relativePath: string;
    absolutePath: string;
    lastUpdated: Date;
}

export class FileUploaded extends Entity implements IFileUploaded {
    name: string;
    relativePath: string;
    absolutePath: string;
    lastUpdated: Date;

    constructor(data: IFileUploaded) {
        super(data);

        this.name = data.name;
        this.relativePath = data.relativePath;
        this.absolutePath = data.absolutePath;
        this.lastUpdated = data.lastUpdated;
    }
}
