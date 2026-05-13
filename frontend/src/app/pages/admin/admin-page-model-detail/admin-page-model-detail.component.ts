import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {MessageService} from "primeng/api";
import {Model, Zone} from "../../../features/home-models/home-model";
import {ApiHomeModelService} from "../../../shared/api/api.home-model.service";
import {Button} from "primeng/button";
import {CurrencyPipe, Location } from "@angular/common";
import {TableModule} from "primeng/table";
import {FormsModule} from "@angular/forms";
import {
  AdminModelDetailInfoComponent
} from "../../../features/admin/admin-model-detail-info/admin-model-detail-info.component";
import {
  AdminModelDetailZonesComponent
} from "../../../features/admin/admin-model-detail-zones/admin-model-detail-zones.component";
import {Toast} from "primeng/toast";

@Component({
  selector: 'app-admin-page-model-detail',
  imports: [
    Button,
    TableModule,
    FormsModule,
    AdminModelDetailInfoComponent,
    AdminModelDetailZonesComponent,
    Toast
  ],
  templateUrl: './admin-page-model-detail.component.html',
  styleUrl: './admin-page-model-detail.component.css',
  providers: [MessageService]
})
export class AdminPageModelDetailComponent implements OnInit {
  model: Model | null = null;
  modelId: string | null = null;
  isLoading = true;

  constructor(
      private route: ActivatedRoute,
      private router: Router,
      private location: Location,
      private messageService: MessageService,
      private apiModelService: ApiHomeModelService
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.modelId = params.get('modelId');
      if (this.modelId) {
        this.loadModel();
      }
    });
  }

  loadModel() {

    if(this.modelId) {
      this.apiModelService.getHomeModelEvenInactive(this.modelId).subscribe(model => {
        this.model = model;
        this.isLoading = false;
      });
    }

    this.isLoading = false;
  }

  updateModel() {
    // Aquí implementarías la lógica para actualizar el modelo en el backend
    console.log('Actualizando modelo:', this.model);
    this.showSuccess('Modelo actualizado correctamente');
  }

  goBack() {
    this.location.back();
  }

  onModelChange(updatedModel: Model) {
    this.model = updatedModel;
    this.updateModel();
  }

  onZonesChange(updatedZones: Zone[]) {
    if (this.model) {
      this.model.zones = updatedZones;
      this.updateModel();
    }
  }

  // Utilidades

  private showSuccess(message: string) {
    this.messageService.add({
      severity: 'success',
      summary: 'Éxito',
      detail: message
    });
  }

  private showInfo(message: string) {
    this.messageService.add({
      severity: 'info',
      summary: 'Información',
      detail: message
    });
  }

  private showError(message: string) {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message
    });
  }
}
