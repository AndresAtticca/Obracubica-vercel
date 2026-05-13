import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {Button} from "primeng/button";
import {ToggleButton} from "primeng/togglebutton";
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {InputText} from "primeng/inputtext";
import {Textarea} from "primeng/textarea";
import {Model} from "../../home-models/home-model";
import {Tooltip} from "primeng/tooltip";
import {FileUpload} from "primeng/fileupload";
import {DatePipe} from "@angular/common";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {ApiHomeModelService, UpdateHomeModelRequest} from "../../../shared/api/api.home-model.service";
import {MessageService} from "primeng/api";
import {Toast} from "primeng/toast";

@Component({
  selector: 'app-admin-model-detail-info-form',
  imports: [
    Button,
    ToggleButton,
    ReactiveFormsModule,
    InputText,
    Textarea,
    Tooltip,
    FileUpload,
    TabPanel,
    DatePipe,
    Tabs,
    TabList,
    Tab,
    TabPanels,
    TabPanel,
    Toast
  ],
  templateUrl: './admin-model-detail-info-form.component.html',
  styleUrl: './admin-model-detail-info-form.component.css',
  providers: [MessageService]
})
export class AdminModelDetailInfoFormComponent implements OnInit {
  @Input() model: Model | null = null;
  @Output() saveForm = new EventEmitter<Model>();
  @Output() cancelForm = new EventEmitter<void>();

  editForm!: FormGroup;

  constructor(
      private fb: FormBuilder,
      private apiHomeModelService: ApiHomeModelService,
      private messageService: MessageService,
  ) {}

  ngOnInit() {
    this.createForm();
  }

  createForm() {
    this.editForm = this.fb.group({
      name: [this.model?.name || '', [Validators.required]],
      description: [this.model?.description || ''],
      size: [this.model?.size || 0, [Validators.required, Validators.min(0.01)]],
      price: [this.model?.price || 0, [Validators.required, Validators.min(0)]],
      isActive: [this.model?.isActive || false]
    });
  }

  saveChanges() {
    if (this.model && this.editForm.valid) {
      const formValue = this.editForm.value;
      const request: UpdateHomeModelRequest = {
        name: formValue.name,
        description: formValue.description,
        size: Number(formValue.size),
        price: Number(formValue.price),
        isActive: formValue.isActive
      };

      this.apiHomeModelService.updateHomeModel(this.model.id, request).subscribe({
        next: (updatedModel) => {
          this.saveForm.emit(updatedModel);
          this.messageService.add({
            severity: 'success',
            summary: 'Modelo actualizado',
            detail: 'Se han actualizado los datos del modelo correctamente'
          });
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Modelo NO actualizado',
            detail: 'Ha ocurrido un error al actualizar. Por favor, inténtelo de nuevo.'
          });
        }
      });
    }
  }

  cancelEdit() {
    this.cancelForm.emit();
  }

  isUploadingImage = false;

  onImageSelected(event: any) {
    const file = event.files[0];
    if (file && this.model) {
      this.isUploadingImage = true;

      this.apiHomeModelService.updateHomeModelPicture(this.model.id, file).subscribe({
        next: (response) => {
          this.isUploadingImage = false;
          if (this.model && response) {
            this.model.picture = response;
            this.saveForm.emit(this.model);

            this.messageService.add({
              severity: 'success',
              summary: 'Imagen actualizada'
            });
          }
        },
        error: (error) => {
          this.isUploadingImage = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Imagen NO actualizada. Por favor, inténtelo de nuevo.'
          });
        }
      });
    }
  }

  removeImage() {
    if (this.model?.picture) {
      // Lógica para eliminar la imagen
      console.log('Eliminar imagen');
    }
  }

  on3DConfigFileUpload(event: any) {
    const files: File[] = event.files;
    if (files && files.length > 0 && this.model) {
      this.apiHomeModelService.upload3DConfigFiles(this.model.id, files).subscribe({
        next: (uploadedFiles) => {
          if (this.model) {
            this.model.model3DConfigFiles = [...this.model.model3DConfigFiles, ...uploadedFiles];
          }
          this.messageService.add({
            severity: 'success',
            summary: 'Archivos actualizados'
          });
          event.files.length = 0;
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Archivos NO actualizados. Por favor, inténtelo de nuevo.'
          });
        }
      });
    }
  }

  onVRFileUpload(event: any) {
    const files: File[] = event.files;
    if (files && files.length > 0 && this.model) {
      this.apiHomeModelService.uploadVRFiles(this.model.id, files).subscribe({
        next: (uploadedFiles) => {
          if (this.model) {
            this.model.model3DVRFiles = [...this.model.model3DVRFiles, ...uploadedFiles];
          }
          this.messageService.add({
            severity: 'success',
            summary: 'Archivos actualizados'
          });
          event.files.length = 0;
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Archivos NO actualizados. Por favor, inténtelo de nuevo.'
          });
        }
      });
    }
  }

  downloadFile(file: any) {
    window.open(file.absolutePath, '_blank');
  }
}
