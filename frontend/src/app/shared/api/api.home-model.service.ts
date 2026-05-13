import {Injectable} from '@angular/core';
import {ApiService} from './api.service';
import {environment} from '../../../environments/environment';
import {Observable, switchMap} from 'rxjs';
import {map} from 'rxjs/operators';
import {IUserHomeConfiguration, Model, UserHomeConfiguration} from "../../features/home-models/home-model";
import {IModel} from "../../features/home-models/home-model.interfaces";
import {FileUploaded, IFileUploaded} from "../domain/file-uploaded";

export interface UpdateHomeModelRequest {
    name: string;
    description: string;
    size: number;
    price: number;
    isActive: boolean;
}

export interface IVariableSelection {
    id: string;
    options: string[];
}

export interface IZoneSelection {
    id: string;
    variables: IVariableSelection[];
}

export interface ISaveConfigNestedRequest {
    name?: string;
    zones: IZoneSelection[];
}

@Injectable({
    providedIn: 'root'
})
export class ApiHomeModelService extends ApiService {
    private readonly url = `${environment.api.baseUrl}/home-models`;

    getHomeModels(): Observable<Model[]> {
        return this.get<IModel[]>(this.url).pipe(
            map((modelsData: IModel[]) => {
                return modelsData.map(modelData => Model.fromJson(modelData));
            })
        );
    }

    getHomeModelsEvenInactive(): Observable<Model[]> {
        const url = `${environment.api.baseUrl}/home-models-all`;
        return this.get<IModel[]>(url).pipe(
            map((modelsData: IModel[]) => {
                return modelsData.map(modelData => Model.fromJson(modelData));
            })
        );
    }

    getHomeModel(modelId: string, userConfigId?: string): Observable<Model> {
        let apiUrl = `${this.url}/${modelId}`;

        if (userConfigId) {
            apiUrl += `?userConfigId=${userConfigId}`;
        }

        return this.get<IModel>(apiUrl).pipe(
            map((modelData: IModel) => {
                return Model.fromJson(modelData);
            })
        );
    }


    getHomeModelEvenInactive(modelId: string): Observable<Model> {
        const url = `${environment.api.baseUrl}/home-models-all/${modelId}`;
        return this.get<IModel>(url).pipe(
            map((modelData: IModel) => {
                return Model.fromJson(modelData);
            })
        );
    }

    updateHomeModel(modelId: string, request: UpdateHomeModelRequest): Observable<Model> {
        return this.put<IModel>(`${this.url}/${modelId}`, request).pipe(
            map((modelData: IModel) => {
                return Model.fromJson(modelData);
            })
        );
    }

    updateHomeModelPicture(modelId: string, file: File): Observable<FileUploaded> {
        return this.getHeadersFile().pipe(
            switchMap((headers) => {
                const formData = new FormData();
                formData.append('file', file);

                return this.post<IFileUploaded>(
                    `${this.url}/${modelId}/picture`,
                    formData,
                    headers
                ).pipe(
                    map((fileData) => new FileUploaded(fileData))
                );
            })
        );
    }

    upload3DConfigFiles(modelId: string, files: File[]): Observable<FileUploaded[]> {
        return this.getHeadersFile().pipe(
            switchMap((headers) => {
                const formData = new FormData();

                // Añadir todos los archivos con el mismo nombre de campo "files"
                files.forEach(file => {
                    formData.append('files', file);
                });

                return this.post<IFileUploaded[]>(
                    `${this.url}/${modelId}/config-3d-files`,
                    formData,
                    headers
                ).pipe(
                    map((filesData) => filesData.map(fileData => new FileUploaded(fileData)))
                );
            })
        );
    }


    uploadVRFiles(modelId: string, files: File[]): Observable<FileUploaded[]> {
        return this.getHeadersFile().pipe(
            switchMap((headers) => {
                const formData = new FormData();

                // Añadir todos los archivos con el mismo nombre de campo "files"
                files.forEach(file => {
                    formData.append('files', file);
                });

                return this.post<IFileUploaded[]>(
                    `${this.url}/${modelId}/config-3d-vr-files`,
                    formData,
                    headers
                ).pipe(
                    map((filesData) => filesData.map(fileData => new FileUploaded(fileData)))
                );
            })
        );
    }

    getUserHomeConfigurations(modelId: string, configId?: string): Observable<UserHomeConfiguration[]> {
        let url = `${environment.api.baseUrl}/home-models/${modelId}/configurations`;
        if(configId) {
            url = url + `?userConfigId=${configId}`;
        }
        return this.get<IUserHomeConfiguration[]>(url).pipe(
            map((modelsData: IUserHomeConfiguration[]) => {
                return modelsData.map(modelData => UserHomeConfiguration.fromJson(modelData));
            })
        );
    }

    saveUserHomeConfiguration(modelId: string, request: ISaveConfigNestedRequest, configId: string | null): Observable<Model> {
        let url: string = `${environment.api.baseUrl}/home-models/${modelId}/configurations`;
        if (configId) {
            url = url + `/${configId}`;
        }

        return this.post<IModel>(url, request).pipe(
            map((modelData: IModel) => {
                return Model.fromJson(modelData);
            })
        );
    }

    getAllUserHomeConfigurations(userId: string): Observable<UserHomeConfiguration[]> {
        const url = `${environment.api.baseUrl}/users/${userId}/configurations`;
        return this.get<IUserHomeConfiguration[]>(url).pipe(
            map((modelsData: IUserHomeConfiguration[]) => {
                return modelsData.map(modelData => UserHomeConfiguration.fromJson(modelData));
            })
        );
    }
}
