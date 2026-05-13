import {Component, OnInit} from '@angular/core';
import {ApiHomeModelService} from "../../../shared/api/api.home-model.service";
import {Model} from "../../../features/home-models/home-model";
import {TableModule} from "primeng/table";
import {Image} from "primeng/image";
import {Button} from "primeng/button";
import {InputSwitch, InputSwitchChangeEvent, InputSwitchModule} from "primeng/inputswitch";
import {FormsModule} from "@angular/forms";
import {CurrencyPipe} from "@angular/common";
import {ToggleButton} from "primeng/togglebutton";
import {Tooltip} from "primeng/tooltip";
import {Router} from "@angular/router";
import {Toast} from "primeng/toast";
import {MessageService} from "primeng/api";
import {LoadingComponent} from "../../../features/common/loading/loading.component";

@Component({
    selector: 'app-admin-page-models',
    imports: [
        TableModule,
        Image,
        Button,
        InputSwitch,
        FormsModule,
        CurrencyPipe,
        InputSwitchModule,
        ToggleButton,
        Tooltip,
        Toast,
        LoadingComponent
    ],
    providers: [MessageService],
    templateUrl: './admin-page-models.component.html',
    styleUrl: './admin-page-models.component.css'
})
export class AdminPageModelsComponent implements OnInit {

    public homeModels: Model[] = [];
    public isLoading: boolean = false;

    constructor(private router: Router,
                private apiModelService: ApiHomeModelService,
                private messageService: MessageService) {
    }

    ngOnInit(): void {
        this.isLoading = true;
        this.apiModelService.getHomeModelsEvenInactive().subscribe({
            next: (homeModels) => {
                this.homeModels = homeModels;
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

    navigateToDetail(modelId: string | number) {
        this.router.navigate(['/admin/models', modelId]);
    }
}
