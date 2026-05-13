import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {
  HomeModelLeftSidebarComponent
} from "../../features/home-models/home-model-left-sidebar/home-model-left-sidebar.component";
import {
  HomeModelRightSidebarComponent
} from "../../features/home-models/home-model-right-sidebar/home-model-right-sidebar.component";
import {HomeModelMainComponent} from "../../features/home-models/home-model-main/home-model-main.component";
import {Model, Zone} from "../../features/home-models/home-model";
import {ApiHomeModelService} from "../../shared/api/api.home-model.service";
import {ActivatedRoute} from "@angular/router";
import {catchError} from "rxjs/operators";
import {of, Subscription} from "rxjs";
import {JsonPipe} from "@angular/common";
import {HomeModelStateService} from "../../features/home-models/home-model-state.service";

@Component({
  selector: 'app-page-model-detail',
  imports: [
    HomeModelLeftSidebarComponent,
    HomeModelRightSidebarComponent,
    HomeModelMainComponent,
  ],
  templateUrl: './page-model-detail.component.html',
  styleUrl: './page-model-detail.component.css'
})
export class PageModelDetailComponent implements OnInit, OnDestroy {
  model: Model | null = null;
  loading: boolean = false;
  error: string | null = null;
  selectedZone: Zone | null = null;
  private subscriptions = new Subscription();

  constructor(
      private homeModelService: ApiHomeModelService,
      private modelStateService: HomeModelStateService,
      private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.setupSubscriptions();
    this.loadModel();
  }

  private loadModel(): void {
    const modelId = this.route.snapshot.paramMap.get('modelId');
    const userConfigId = this.route.snapshot.queryParamMap.get('configId');


    if (!modelId) {
      this.error = 'ID del modelo no encontrado';
      return;
    }

    this.loading = true;
    this.error = null;

    this.homeModelService.getHomeModel(modelId, userConfigId || undefined)
        .pipe(
            catchError(error => {
              console.error('Error al cargar el modelo:', error);
              this.error = 'Error al cargar el modelo. Por favor, inténtalo de nuevo.';
              this.loading = false;
              return of(null);
            })
        ).subscribe({
      next: (model) => {
        if (model) {
          this.modelStateService.setModel(model);
          console.log('Modelo cargado:', model);
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.error = 'Error inesperado al cargar el modelo';
        this.loading = false;
      }
    });
  }

  onZoneSelected(zoneId: string): void {
    this.modelStateService.selectZone(zoneId);
  }

  onOptionSelected(zoneId: string, variableId: string, optionId: string): void {
    this.modelStateService.selectOption(zoneId, variableId, optionId);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private setupSubscriptions(): void {
    this.subscriptions.add(
        this.modelStateService.model$.subscribe(model => {
          this.model = model;
        })
    );

    this.subscriptions.add(
        this.modelStateService.selectedZone$.subscribe(zone => {
          this.selectedZone = zone;
        })
    );
  }
}
