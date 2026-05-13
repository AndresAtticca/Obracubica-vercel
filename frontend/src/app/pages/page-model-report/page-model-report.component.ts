import {ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {Button} from "primeng/button";
import {FormsModule} from "@angular/forms";
import {InputText} from "primeng/inputtext";
import {ConfigMapper, Model} from "../../features/home-models/home-model";
import {HomeModelStateService} from "../../features/home-models/home-model-state.service";
import {ApiHomeModelService} from "../../shared/api/api.home-model.service";
import {MessageService} from "primeng/api";
import {Subscription} from "rxjs";
import {Toast} from "primeng/toast";
import {FloatLabel} from "primeng/floatlabel";
import {ActivatedRoute, NavigationExtras, Router} from "@angular/router";
import {ModelPriceSummaryComponent} from "../../features/home-models/model-price-summary/model-price-summary.component";
import {DatePipe, JsonPipe, Location} from "@angular/common";
import {LoadingComponent} from "../../features/common/loading/loading.component";
import {AuthService} from "../../shared/auth/services/auth.service";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
    selector: 'app-page-model-report',
    imports: [
        Button,
        FormsModule,
        InputText,
        Toast,
        FloatLabel,
        ModelPriceSummaryComponent,
        DatePipe
    ],
    providers: [MessageService],
    templateUrl: './page-model-report.component.html',
    styleUrl: './page-model-report.component.css'
})
export class PageModelReportComponent implements OnInit, OnDestroy {
    model: Model | null = null;
    selectedConfig: string = '';
    public configName: string = '';
    userName: string = 'Nombre de Usuario';
    currentDate: Date = new Date();
    @ViewChild('priceSummary') priceSummaryComponent?: ModelPriceSummaryComponent;


    public isLoading = false;

    constructor(
        private modelStateService: HomeModelStateService,
        private apiModelService: ApiHomeModelService,
        private messageService: MessageService,
        private route: ActivatedRoute,
        private authService: AuthService,
        private router: Router,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {
        const initialModel = this.modelStateService.getCurrentModel();

        if (initialModel) {
            this.isLoading = false;
            this.model = initialModel;
            if(this.model.configId) {
                this.apiModelService.getUserHomeConfigurations(this.model.id).subscribe(configurations => {
                    this.configName = configurations.find(x => x.id == this.model?.configId)?.name ?? 'desconocida';
                });
            }
        } else {
            this.isLoading = true;

            const modelId = this.route.snapshot.paramMap.get('modelId');
            const configId = this.route.snapshot.queryParamMap.get('configId') ?? undefined;
            if(configId) {
                this.selectedConfig = configId;
                if(modelId) {
                    this.apiModelService.getUserHomeConfigurations(modelId, configId).subscribe(configurations => {
                        this.configName = configurations.find(x => x.id == this.selectedConfig)?.name ?? 'desconocida';
                    });
                }
            }

            if (modelId) {
                this.apiModelService.getHomeModel(modelId, configId).subscribe({
                    next: (fetchedModel) => {
                        this.modelStateService.setModel(fetchedModel);
                        this.model = fetchedModel;
                    },
                    error: (err) => {
                        this.isLoading = false;
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'No se pudo cargar el modelo. Por favor, inténtalo de nuevo.'
                        });
                    }
                });
            } else {
                this.isLoading = false;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'No se ha encontrado un ID de modelo en la URL.'
                });
            }
        }

        this.userName = this.authService.getApiUser()?.getFullName() ?? 'Uusario Invitado';
    }

    ngOnDestroy(): void {

    }

    saveOrGenerateReport(): void {
        if (this.model) {
            let request = ConfigMapper.fromModel(this.model);
            request.name = this.configName;
            console.log('requestname', request.name);
            this.apiModelService.saveUserHomeConfiguration(this.model.id, request, this.model.configId)
                .subscribe({
                    next: (model) => {
                        this.model = model;
                        this.modelStateService.setModel(this.model);
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Guardado',
                            detail: 'Configuración guardada correctamente.'
                        });
                    },
                    error: (err) => {
                        this.isLoading = false;
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Error al guardar las configuración. Prueba de nuevo.'
                        });
                    },
                    complete: () => {
                        this.isLoading = false;
                    }
                });
        }
    }

    navigateToDetail(): void {
        if(this.model) {
            const navigationExtras: NavigationExtras = {};
            if (this.model.configId) {
                navigationExtras.queryParams = {configId: this.model.configId};
            }
            this.router.navigate(['/detail', this.model.id], navigationExtras);
        }
    }

    public printReport(): void {
        const reportElement = document.getElementById('printable-report');

        if (reportElement) {
            this.priceSummaryComponent?.expandAll();
            this.cdr.detectChanges();
            // Antes de "sacar la foto", expandimos todo para que se vea completo
            // (Suponiendo que aún tienes la referencia al componente hijo)

            html2canvas(reportElement, { useCORS: true }).then(canvas => {
                const contentDataURL = canvas.toDataURL('image/png');

                // Dimensiones de un A4 en mm
                const pdfWidth = 210;
                const pdfHeight = 297;

                // Creamos el PDF en orientación vertical (p), unidades en mm, tamaño A4
                const pdf = new jsPDF('p', 'mm', 'a4');

                const canvasWidth = canvas.width;
                const canvasHeight = canvas.height;
                const canvasAspectRatio = canvasHeight / canvasWidth;

                // Calculamos el ancho y alto de la imagen en el PDF para que quepa
                let finalImageWidth = pdfWidth;
                let finalImageHeight = finalImageWidth * canvasAspectRatio;

                // Si la imagen es más alta que la página, la reescalamos
                if (finalImageHeight > pdfHeight) {
                    finalImageHeight = pdfHeight;
                    finalImageWidth = finalImageHeight / canvasAspectRatio;
                }

                // Añadimos la imagen al PDF
                pdf.addImage(contentDataURL, 'PNG', 0, 0, finalImageWidth, finalImageHeight);

                // Descargamos el PDF
                pdf.save(`informe-${this.model?.name}.pdf`);
            });
        } else {
            console.error("No se encontró el elemento para exportar a PDF.");
        }
    }

}
