import {Component, EventEmitter, Input, OnChanges, OnInit, Output} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {InputNumber} from "primeng/inputnumber";
import {Button} from "primeng/button";
import {InputText} from "primeng/inputtext";
import {UpdateOptionModel} from "../../../shared/api/api.variables.service";

@Component({
  selector: 'app-admin-option-form',
  imports: [
    ReactiveFormsModule,
    InputNumber,
    Button,
    InputText
  ],
  templateUrl: './admin-option-form.component.html',
  styleUrl: './admin-option-form.component.css'
})
export class AdminOptionFormComponent implements OnInit, OnChanges {
  @Input() option: any = null;
  @Output() save = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  optionForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.createForm();
  }

  ngOnChanges() {
    if (this.optionForm) {
      this.updateForm();
    }
  }

  createForm() {
    this.optionForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      price: [0, [Validators.required, Validators.min(0)]]
    });

    this.updateForm();
  }

  updateForm() {
    if (this.option) {
      this.optionForm.patchValue({
        name: this.option.name,
        price: this.option.price
      });
    }
  }

  saveOption() {
    if (this.optionForm.valid && this.option) {
      const formValue = this.optionForm.value;

      const updatedOption: UpdateOptionModel = {
        optionId: this.option.id,
        variableId: '',
        name: formValue.name,
        price: Number(formValue.price)
      };

      this.save.emit(updatedOption);
    }
  }

  cancelForm() {
    this.cancel.emit();
  }
}
