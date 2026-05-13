import {Component, EventEmitter, Input, OnChanges, OnInit, Output} from '@angular/core';
import { Zone } from '../../home-models/home-model';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {UpdateZoneModel} from "../../../shared/api/api.zones.service";
import {Button} from "primeng/button";
import {InputText} from "primeng/inputtext";

@Component({
  selector: 'app-admin-zone-form',
  imports: [
    Button,
    InputText,
    ReactiveFormsModule
  ],
  templateUrl: './admin-zone-form.component.html',
  styleUrl: './admin-zone-form.component.css'
})
export class AdminZoneFormComponent implements OnInit, OnChanges {
  @Input() zone: Zone | null = null;
  @Output() save = new EventEmitter<UpdateZoneModel>();
  @Output() cancel = new EventEmitter<void>();

  zoneForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.createForm();
  }

  ngOnChanges() {
    if (this.zoneForm) {
      this.updateForm();
    }
  }

  createForm() {
    this.zoneForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]]
    });

    this.updateForm();
  }

  updateForm() {
    if (this.zone) {
      this.zoneForm.patchValue({
        name: this.zone.name
      });
    } else {
      this.zoneForm.reset();
    }
  }

  saveZone() {
    if (this.zoneForm.valid && this.zone) {
      const formValue = this.zoneForm.value;

      const model: UpdateZoneModel = {
        id: this.zone.id,
        name: formValue.name
      };
      this.save.emit(model);
    }
  }

  cancelForm() {
    this.cancel.emit();
  }
}
