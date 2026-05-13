import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {TranslateService} from "@ngx-translate/core";
import {PrimeNG} from "primeng/config";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  imports: [
    RouterOutlet
  ]
})
export class AppComponent implements OnInit {
  title = 'Obra Cúbica';
  
  constructor(private translate: TranslateService,
              private config: PrimeNG) {
  }

  ngOnInit(): void {
    this.translate.setDefaultLang('en');
    this.translate.stream(['primeng']).subscribe((translations: any) => {
      this.config.setTranslation(translations['primeng']);
    });
  }
}
