// zones-page.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService} from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import {ApiZonesService, UpdateZoneModel} from "../../../shared/api/api.zones.service";
import { Zone } from '../../../features/home-models/home-model';
import {AdminZoneFormComponent} from "../../../features/admin/admin-zone-form/admin-zone-form.component";
import {LoadingComponent} from "../../../features/common/loading/loading.component";

@Component({
  selector: 'app-admin-page-zones',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TableModule,
    DialogModule,
    TooltipModule,
    ToastModule,
    AdminZoneFormComponent,
    LoadingComponent
  ],
  providers: [MessageService],
  templateUrl: './admin-page-zones.component.html',
  styleUrls: ['./admin-page-zones.component.css']
})
export class AdminPageZonesComponent implements OnInit {
  zones: Zone[] = [];
  selectedZone: Zone | null = null;
  showEditModal = false;

  public isLoading: boolean = false;

  constructor(private apiZonesService: ApiZonesService,
      private messageService: MessageService) {}

  ngOnInit() {
    this.loadZones();
  }

  loadZones() {
    this.isLoading = true;
    this.apiZonesService.getZones().subscribe({
      next: (zones) => {
        this.zones = zones;
      },
      error: (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar las zonas. Prueba de nuevo.'
        });
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  openEditModal(zone: Zone) {
    this.selectedZone = new Zone(zone.id, zone.name, zone.variables, zone.selected);
    this.showEditModal = true;
  }

  onZoneSaved(model: UpdateZoneModel) {
    this.apiZonesService.updateZone(model.id, model).subscribe({
      next: (zone: Zone) => {
        const index = this.zones.findIndex(z => z.id === zone.id);
        if (index !== -1) {
          this.zones[index] = zone;
        }
        this.showSuccess('Zona actualizada correctamente');
        this.onModalClosed();
      },
      error: (error) => {
        console.error('Error al actualizar zona:', error);
        this.showError('Error al actualizar la zona');
      }
    });
  }

  onModalClosed() {
    this.showEditModal = false;
    this.selectedZone = null;
  }

  private showSuccess(message: string) {
    this.messageService.add({
      severity: 'success',
      summary: 'Éxito',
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
