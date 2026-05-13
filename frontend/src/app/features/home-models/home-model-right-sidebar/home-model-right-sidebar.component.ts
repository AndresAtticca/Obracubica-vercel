import {Component, OnDestroy, OnInit} from '@angular/core';
import {Button} from "primeng/button";
import {Card} from "primeng/card";
import {DropdownModule} from "primeng/dropdown";
import {FormsModule} from "@angular/forms";
import {HomeModelStateService} from "../home-model-state.service";
import {Model, UserHomeConfiguration, Variable, Zone} from "../home-model";
import {Subscription} from "rxjs";
import {ApiHomeModelService} from "../../../shared/api/api.home-model.service";
import {MessageService} from "primeng/api";
import {LoadingComponent} from "../../common/loading/loading.component";
import {ActivatedRoute, NavigationExtras, Router} from "@angular/router";
import {ModelPriceSummaryComponent} from "../model-price-summary/model-price-summary.component";
import {Divider} from "primeng/divider";


@Component({
    selector: 'app-home-model-right-sidebar',
    imports: [
        Button,
        Card,
        DropdownModule,
        FormsModule,
        LoadingComponent,
        ModelPriceSummaryComponent,
        Divider,
    ],
    providers: [MessageService],
    templateUrl: './home-model-right-sidebar.component.html',
    styleUrl: './home-model-right-sidebar.component.css'
})
export class HomeModelRightSidebarComponent implements OnInit, OnDestroy {
    model: Model | null = null;
    selectedConfig: string = '';

    private subscriptions = new Subscription();
    public isLoading = false;

    savedConfigs: UserHomeConfiguration[] = []

    constructor(private modelStateService: HomeModelStateService,
                private apiModelService: ApiHomeModelService,
                private messageService: MessageService,
                private router: Router,
                private route: ActivatedRoute) {
    }

    ngOnInit(): void {
        this.subscriptions.add(
            this.modelStateService.model$.subscribe(model => {
                this.model = model;
                if (this.model) {
                    this.isLoading = true;
                    this.apiModelService.getUserHomeConfigurations(this.model?.id).subscribe({
                        next: (configs) => {
                            this.savedConfigs = configs;
                            if (this.model?.configId) {
                                const config = this.savedConfigs.find(x => x.id == this.model?.configId);
                                if (config) {
                                    this.selectedConfig = config.id;
                                }
                            }
                        },
                        error: (err) => {
                            this.isLoading = false;
                            this.messageService.add({
                                severity: 'error',
                                summary: 'Error',
                                detail: 'Error al cargar las configuraciones. Prueba de nuevo.'
                            });
                        },
                        complete: () => {
                            this.isLoading = false;
                        }
                    });
                }
            })
        );
    }

    ngOnDestroy(): void {
        this.subscriptions.unsubscribe();
    }

    onConfigChange(): void {
        if (this.selectedConfig && this.model) {
            this.isLoading = true;
            this.apiModelService.getHomeModel(this.model.id, this.selectedConfig).subscribe({
                next: (model) => {
                    this.modelStateService.setModel(model);
                    this.router.navigate([],
                        {
                            relativeTo: this.route,
                            queryParams: {configId: this.selectedConfig}
                        }
                    );
                },
                error: (err) => {
                    this.isLoading = false;
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Error al cargar el modelo. Prueba de nuevo.'
                    });
                },
                complete: () => {
                    this.isLoading = false;
                }
            });
        }
    }

    createNewConfig(): void {
        if(this.model) {
            this.isLoading = true;
            this.apiModelService.getHomeModel(this.model.id).subscribe({
                next: (model) => {
                    this.modelStateService.setModel(model);
                    this.selectedConfig = '';
                    this.router.navigate([],
                        {
                            relativeTo: this.route,
                            queryParams: {}
                        }
                    );
                },
                error: (err) => {
                    this.isLoading = false;
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Error al cargar el modelo. Prueba de nuevo.'
                    });
                },
                complete: () => {
                    this.isLoading = false;
                }
            });
        }
    }

    navigateToReport(): void {
        if (this.model) {
            const navigationExtras: NavigationExtras = {};
            if (this.selectedConfig) {
                navigationExtras.queryParams = {configId: this.selectedConfig};
            }
            this.router.navigate(['/reports', this.model.id], navigationExtras);
        }
    }
}
