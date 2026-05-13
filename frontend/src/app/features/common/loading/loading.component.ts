import {Component, Input} from '@angular/core';
import {ProgressSpinner} from "primeng/progressspinner";

@Component({
  selector: 'app-loading',
  imports: [
    ProgressSpinner
  ],
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.css'
})
export class LoadingComponent {
  public showLoader = false;
  @Input() message: string = 'Cargando...';
  @Input() delay = 300;
  @Input() mode: 'fullscreen' | 'inline' = 'fullscreen';
  @Input() background: string = 'auto';
  @Input() transition: string = 'none';

  private timerId: any = null;

  @Input()
  set isLoading(loading: boolean) {
    if (this.timerId) {
      clearTimeout(this.timerId);
    }

    if (loading) {
      this.timerId = setTimeout(() => {
        this.showLoader = true;
      }, this.delay);
    } else {
      this.showLoader = false;
    }
  }
}
