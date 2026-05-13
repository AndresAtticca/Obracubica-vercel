import {Component, EventEmitter, Input, Output} from '@angular/core';
import {PrimeTemplate} from "primeng/api";
import {InputNumber} from "primeng/inputnumber";
import {FormsModule} from "@angular/forms";
import {CurrencyPipe} from "@angular/common";
import {Inplace} from "primeng/inplace";
import {InputText} from "primeng/inputtext";
import {TableModule} from "primeng/table";
import {Accordion, AccordionContent, AccordionHeader, AccordionPanel} from "primeng/accordion";
import { Zone} from "../../home-models/home-model";
import {Button} from "primeng/button";
import {Tooltip} from "primeng/tooltip";

@Component({
  selector: 'app-admin-model-detail-zones',
  imports: [
    PrimeTemplate,
    InputNumber,
    FormsModule,
    CurrencyPipe,
    Inplace,
    InputText,
    TableModule,
    AccordionContent,
    AccordionHeader,
    AccordionPanel,
    Accordion,
    Button,
    Tooltip
  ],
  templateUrl: './admin-model-detail-zones.component.html',
  styleUrl: './admin-model-detail-zones.component.css'
})
export class AdminModelDetailZonesComponent {
  @Input() zones: Zone[] = [];
  @Output() zonesChange = new EventEmitter<Zone[]>();

  editingZone: number | null = null;
  editingVariable: string | null = null;
  editingOption: string | null = null;

  // Edición de zonas
  editZoneName(zoneIndex: number) {
    this.editingZone = zoneIndex;
  }

  saveZoneName(zoneIndex: number) {
    this.editingZone = null;
    this.onZonesChange();
  }

  // Edición de variables
  editVariableName(zoneIndex: number, varIndex: number) {
    this.editingVariable = `${zoneIndex}-${varIndex}`;
  }

  saveVariableName(zoneIndex: number, varIndex: number) {
    this.editingVariable = null;
    this.onZonesChange();
  }

  // Edición de opciones
  editOption(zoneIndex: number, varIndex: number, optIndex: number) {
    this.editingOption = `${zoneIndex}-${varIndex}-${optIndex}`;
  }

  saveOption(zoneIndex: number, varIndex: number, optIndex: number) {
    this.editingOption = null;
    this.onZonesChange();
  }

  cancelEditOption() {
    this.editingOption = null;
    // Aquí podrías restaurar valores originales si los guardaste
  }

  onZonesChange() {
    this.zonesChange.emit(this.zones);
  }

  cancelEditZone() {
    this.editingZone = null;
    // Aquí podrías restaurar el valor original si lo guardaste
  }
}
