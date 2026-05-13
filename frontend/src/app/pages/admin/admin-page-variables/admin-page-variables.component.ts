import {Component, OnInit} from '@angular/core';
import {Button} from "primeng/button";
import {Dialog} from "primeng/dialog";
import {MessageService, PrimeTemplate} from "primeng/api";
import {TableModule} from "primeng/table";
import {Tooltip} from "primeng/tooltip";
import {Option, Variable, Zone} from "../../../features/home-models/home-model";
import {ApiVariablesService, UpdateOptionModel, UpdateVariableModel} from "../../../shared/api/api.variables.service";
import {AdminVariableFormComponent} from "../../../features/admin/admin-variable-form/admin-variable-form.component";
import {Accordion, AccordionContent, AccordionHeader, AccordionPanel} from "primeng/accordion";
import {CurrencyPipe} from "@angular/common";
import {AdminOptionFormComponent} from "../../../features/admin/admin-option-form/admin-option-form.component";
import {ToastModule} from "primeng/toast";
import {LoadingComponent} from "../../../features/common/loading/loading.component";

@Component({
    selector: 'app-admin-page-variables',
    imports: [
        Button,
        Dialog,
        TableModule,
        Tooltip,
        AdminVariableFormComponent,
        Accordion,
        AccordionPanel,
        AccordionHeader,
        AccordionContent,
        CurrencyPipe,
        ToastModule,
        AdminOptionFormComponent,
        LoadingComponent
    ],
    templateUrl: './admin-page-variables.component.html',
    styleUrl: './admin-page-variables.component.css',
    providers: [MessageService],
})
export class AdminPageVariablesComponent implements OnInit {
    variables: Variable[] = [];
    selectedVariable: Variable | null = null;
    showEditModal = false;

    selectedOption: any = null;
    showOptionEditModal = false;
    selectedOptionVarIndex: number = -1;
    selectedOptionIndex: number = -1;

    public isLoading: boolean = false;

    constructor(private apiVariablesService: ApiVariablesService,
                private messageService: MessageService) {
    }

    ngOnInit() {
        this.loadVariables();
    }

    loadVariables() {
        this.isLoading = true;
        this.apiVariablesService.getVariables().subscribe({
            next: (variables) => {
                this.variables = variables;
            },
            error: (err) => {
                this.isLoading = false;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Error al cargar las variables. Prueba de nuevo.'
                });
            },
            complete: () => {
                this.isLoading = false;
            }
        });
    }

    openEditModal(variable: Variable) {
        this.selectedVariable = new Variable(variable.id, variable.name, variable.options, variable.group);
        this.showEditModal = true;
    }

    onVariableSaved(model: UpdateVariableModel) {
        this.apiVariablesService.updateVariable(model.id, model).subscribe({
            next: (variable: Variable) => {
                const index = this.variables.findIndex(z => z.id === variable.id);
                if (index !== -1) {
                    this.variables[index] = variable;
                }
                this.showSuccess('Variable actualizada correctamente');
                this.onModalClosed();
            },
            error: (error) => {
                console.error('Error al actualizar variable:', error);
                this.showError('Error al actualizar la variable');
            }
        });
    }

    onModalClosed() {
        this.showEditModal = false;
        this.selectedVariable = null;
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

    openOptionEditModal(option: any, varIndex: number, optIndex: number) {
        this.selectedOption = { ...option };
        this.selectedOptionVarIndex = varIndex;
        this.selectedOptionIndex = optIndex;
        this.showOptionEditModal = true;
    }

    onOptionModalClosed() {
        this.showOptionEditModal = false;
        this.selectedOption = null;
        this.selectedOptionVarIndex = -1;
        this.selectedOptionIndex = -1;
    }


    onOptionSaved(model: UpdateOptionModel) {
        model.variableId = this.variables[this.selectedOptionVarIndex].id;
        this.apiVariablesService.updateVariableOption(model.variableId, model.optionId, model).subscribe({
            next: (updatedOption: Option) => {
                this.variables[this.selectedOptionVarIndex].options[this.selectedOptionIndex] = updatedOption;
                this.showSuccess('Opción actualizada correctamente');
                this.onOptionModalClosed();
            },
            error: (error) => {
                console.error('Error al actualizar opción:', error);
                this.showError('Error al actualizar la opción');
            }
        });
    }
}
