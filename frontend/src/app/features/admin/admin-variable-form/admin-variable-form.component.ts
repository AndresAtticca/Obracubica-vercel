import {Component, EventEmitter, Input, OnChanges, OnInit, Output} from '@angular/core';
import {Button} from "primeng/button";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import {InputText} from "primeng/inputtext";
import {Variable, Zone} from "../../home-models/home-model";
import {UpdateZoneModel} from "../../../shared/api/api.zones.service";
import {UpdateVariableModel} from "../../../shared/api/api.variables.service";

@Component({
  selector: 'app-admin-variable-form',
    imports: [
        Button,
        FormsModule,
        InputText,
        ReactiveFormsModule
    ],
  templateUrl: './admin-variable-form.component.html',
  styleUrl: './admin-variable-form.component.css'
})
export class AdminVariableFormComponent implements OnInit, OnChanges {
    @Input() variable: Variable | null = null;
    @Output() save = new EventEmitter<UpdateVariableModel>();
    @Output() cancel = new EventEmitter<void>();

    variableForm!: FormGroup;

    constructor(private fb: FormBuilder) {}

    ngOnInit() {
        this.createForm();
    }

    ngOnChanges() {
        if (this.variableForm) {
            this.updateForm();
        }
    }

    createForm() {
        this.variableForm = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(2)]]
        });

        this.updateForm();
    }

    updateForm() {
        if (this.variable) {
            this.variableForm.patchValue({
                name: this.variable.name
            });
        } else {
            this.variableForm.reset();
        }
    }

    saveVariable() {
        if (this.variableForm.valid && this.variable) {
            const formValue = this.variableForm.value;

            const model: UpdateVariableModel = {
                id: this.variable.id,
                name: formValue.name
            };
            this.save.emit(model);
        }
    }

    cancelForm() {
        this.cancel.emit();
    }
}

