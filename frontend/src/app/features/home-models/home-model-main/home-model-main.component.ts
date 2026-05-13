import {Component, ViewChild, OnInit, OnDestroy, ChangeDetectorRef} from '@angular/core';
import { UnityPlaceholderComponent } from "../../3d/unity-placeholder/unity-placeholder.component";
import {DropdownModule} from "primeng/dropdown";
import {FormsModule} from "@angular/forms";
import {Model, Option, Variable, Zone} from "../home-model";
import {Subscription} from "rxjs";
import {HomeModelStateService} from "../home-model-state.service";
import {LoadingComponent} from "../../common/loading/loading.component";

@Component({
  selector: 'app-home-model-main',
  templateUrl: './home-model-main.component.html',
  imports: [
    UnityPlaceholderComponent,
    DropdownModule,
    FormsModule,
    LoadingComponent
  ],
  styleUrls: ['./home-model-main.component.css']
})
export class HomeModelMainComponent implements OnInit, OnDestroy {
  @ViewChild('unity') unity!: UnityPlaceholderComponent;

  model: Model | null = null;
  selectedZone: Zone | null = null;
  private subscriptions = new Subscription();
  public isLoading = false;

  constructor(private modelStateService: HomeModelStateService,
              private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.isLoading = true;
    this.subscriptions.add(
        this.modelStateService.model$.subscribe(model => {
          this.model = model;
          this.sendModelToUnity();
        })
    );

    this.subscriptions.add(
        this.modelStateService.selectedZone$.subscribe(zone => {
          this.selectedZone = zone;
          this.sendModelToUnity();
          this.cdr.detectChanges();
        })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  get currentZoneTitle(): string {
    return this.selectedZone ? this.selectedZone.name : 'Cargando...';
  }

  get variables(): Variable[] {
    return this.selectedZone ? this.selectedZone.variables : [];
  }

  onVariableChange(variable: Variable, selectedOptionId: string): void {
    if (!this.selectedZone) return;

    this.modelStateService.selectOption(this.selectedZone.id, variable.id, selectedOptionId);
  }

  public onUnityLoaded(): void {
    setTimeout(() => {
      this.isLoading = false;
    }, 2000);
    this.sendModelToUnity();
  }

  private sendModelToUnity(): void {
    if (this.model) {
      this.unity.sendData(this.model.toJson());
    }
  }


  selectObject(data: string): void {
    this.unity?.sendData(data);
  }

  getSelectedOption(variable: Variable): Option | null {
    return variable.options.find(opt => opt.selected) || null;
  }

  getVariableOptions(variable: Variable): Array<{label: string, value: string}> {
    return variable.options.map(option => ({
      label: option.name,
      value: option.id
    }));
  }

  getSelectedOptionId(variable: Variable): string {
    const selected = this.getSelectedOption(variable);
    return selected ? selected.id : '';
  }
}
