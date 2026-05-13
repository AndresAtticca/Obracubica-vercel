import { Injectable } from '@angular/core';
import {BehaviorSubject} from "rxjs";
import {Model, Variable, Zone} from "./home-model";

@Injectable({
  providedIn: 'root'
})
export class HomeModelStateService {
  private modelSubject = new BehaviorSubject<Model | null>(null);
  private selectedZoneSubject = new BehaviorSubject<Zone | null>(null);

  public model$ = this.modelSubject.asObservable();
  public selectedZone$ = this.selectedZoneSubject.asObservable();

  setModel(model: Model): void {
    if (model.zones && model.zones.length > 0) {

      model.zones.forEach(zone => {
        zone.variables.forEach(variable => {

          const hasSelectedOption = variable.options.some(option => option.selected);

          if (!hasSelectedOption) {
            variable.options.forEach(option => {
              option.selected = false;
            });

            if (variable.options.length > 0) {
              variable.options[0].selected = true;
            }
          }
        });
      });

      model.zones.forEach(zone => zone.selected = false);
      model.zones[0].selected = true;
      this.selectedZoneSubject.next(model.zones[0]);
    }

    this.modelSubject.next(model);
  }

  getCurrentModel(): Model | null {
    return this.modelSubject.getValue();
  }

  getCurrentSelectedZone(): Zone | null {
    return this.selectedZoneSubject.getValue();
  }

  selectZone(zoneId: string): void {
    const currentModel = this.getCurrentModel();
    if (!currentModel) return;

    currentModel.zones.forEach(zone => zone.selected = false);
    const selectedZone = currentModel.zones.find(zone => zone.id === zoneId);
    if (selectedZone) {
      selectedZone.selected = true;
      this.selectedZoneSubject.next(selectedZone);
      this.modelSubject.next(currentModel);
    }
  }

  selectOption(zoneId: string, variableId: string, optionId: string): void {
    const currentModel = this.getCurrentModel();
    if (!currentModel) return;

    const zone = currentModel.zones.find(z => z.id === zoneId);
    if (!zone) return;

    const variable = zone.variables.find(v => v.id === variableId);
    if (!variable) return;

    variable.options.forEach(opt => opt.selected = false);
    const option = variable.options.find(opt => opt.id === optionId);
    if (option) {
      option.selected = true;
      this.modelSubject.next(currentModel);
    }
  }

  getTotalPrice(): number {
    const model = this.getCurrentModel();
    if (!model) return 0;

    return model.zones.reduce((total, zone) => {
      const zoneTotal = zone.variables.reduce((zoneSum, variable) => {
        const selectedOption = variable.options.find(opt => opt.selected);
        return zoneSum + (selectedOption ? selectedOption.price : 0);
      }, 0);
      return total + zoneTotal;
    }, 0);
  }

  getZonePrice(zoneId: string): number {
    const model = this.getCurrentModel();
    if (!model) return 0;

    const zone = model.zones.find(z => z.id === zoneId);
    if (!zone) return 0;

    return zone.variables.reduce((total, variable) => {
      const selectedOption = variable.options.find(opt => opt.selected);
      return total + (selectedOption ? selectedOption.price : 0);
    }, 0);
  }

  clearModel(): void {
    this.modelSubject.next(null);
    this.selectedZoneSubject.next(null);
  }
}
