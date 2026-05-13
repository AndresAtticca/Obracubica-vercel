import {Component, EventEmitter, Input, Output} from '@angular/core';
import {ToggleButton} from "primeng/togglebutton";
import {FormsModule} from "@angular/forms";
import {InputNumber} from "primeng/inputnumber";
import {Inplace} from "primeng/inplace";
import {PrimeTemplate} from "primeng/api";
import {Textarea} from "primeng/textarea";
import {Image} from "primeng/image";
import {Model} from "../../home-models/home-model";
import {InputText} from "primeng/inputtext";
import {CurrencyPipe} from "@angular/common";
import {Dialog} from "primeng/dialog";
import {
  AdminModelDetailInfoFormComponent
} from "../admin-model-detail-info-form/admin-model-detail-info-form.component";
import {Button} from "primeng/button";

@Component({
  selector: 'app-admin-model-detail-info',
  imports: [
    FormsModule,
    CurrencyPipe,
    Dialog,
    AdminModelDetailInfoFormComponent,
    Button
  ],
  templateUrl: './admin-model-detail-info.component.html',
  styleUrl: './admin-model-detail-info.component.css'
})
export class AdminModelDetailInfoComponent {
  @Input() model: Model | null = null;
  @Output() modelChange = new EventEmitter<Model>();

  showEditModal = false;
  showImagePreview = false;

  openEditModal() {
    this.showEditModal = true;
  }

  onModalClosed() {
    this.showEditModal = false;
  }

  onSave(updatedModel: any) {
    this.model = updatedModel;
    if(this.model) {
      this.modelChange.emit(this.model);
    }
    this.showEditModal = false;
  }
}
