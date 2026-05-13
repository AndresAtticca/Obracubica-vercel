import { Injectable } from '@angular/core';
import {ApiService} from "./api.service";
import {environment} from "../../../environments/environment";
import {Observable} from "rxjs";
import {Option, Variable, Zone} from "../../features/home-models/home-model";
import {IOption, IVariable, IZone} from "../../features/home-models/home-model.interfaces";
import {map} from "rxjs/operators";


export interface UpdateVariableModel {
  id: string;
  name: string;
}

export interface UpdateOptionModel{
    variableId: string;
    optionId: string;
    name: string;
    price: number;
}

@Injectable({
  providedIn: 'root'
})
export class ApiVariablesService extends ApiService {
  private readonly url = `${environment.api.baseUrl}/variables`;

  getVariables(): Observable<Variable[]> {
    return this.get<IVariable[]>(this.url).pipe(
        map((variablesData: IVariable[]) => {
          return variablesData.map(variableData => Variable.fromJson(variableData));
        })
    );
  }

  updateVariable(variableId: string, request: UpdateVariableModel): Observable<Variable> {
    return this.put<IVariable>(`${this.url}/${variableId}`, request).pipe(
        map((variableData: IVariable) => {
          return Variable.fromJson(variableData);
        })
    );
  }

    updateVariableOption(variableId: string, optionId: string, request: UpdateOptionModel): Observable<Option> {
        return this.put<IOption>(`${this.url}/${variableId}/options/${optionId}`, request).pipe(
            map((optionData: IOption) => {
                return Option.fromJson(optionData);
            })
        );
    }

}
