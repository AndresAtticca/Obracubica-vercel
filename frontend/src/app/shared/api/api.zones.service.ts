import {Injectable} from '@angular/core';
import {ApiService} from "./api.service";
import {environment} from "../../../environments/environment";
import {Observable} from "rxjs";
import { Zone} from "../../features/home-models/home-model";
import { IZone} from "../../features/home-models/home-model.interfaces";
import {map} from "rxjs/operators";

export interface UpdateZoneModel {
    id: string;
    name: string;
}

@Injectable({
    providedIn: 'root'
})
export class ApiZonesService extends ApiService {
    private readonly url = `${environment.api.baseUrl}/zones`;

    getZones(): Observable<Zone[]> {
        return this.get<IZone[]>(this.url).pipe(
            map((zonesData: IZone[]) => {
                return zonesData.map(zoneData => Zone.fromJson(zoneData));
            })
        );
    }

    updateZone(zoneId: string, request: UpdateZoneModel): Observable<Zone> {
        return this.put<IZone>(`${this.url}/${zoneId}`, request).pipe(
            map((zoneData: IZone) => {
                return Zone.fromJson(zoneData);
            })
        );
    }
}
