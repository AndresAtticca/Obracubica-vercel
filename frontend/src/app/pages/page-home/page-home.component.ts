import {Component, OnInit } from '@angular/core';
import {Model} from "../../features/home-models/home-model";
import {Router} from "@angular/router";
import {Button} from "primeng/button";
import {PrimeTemplate} from "primeng/api";
import {Card} from "primeng/card";
import {ApiHomeModelService} from "../../shared/api/api.home-model.service";

@Component({
  selector: 'app-page-home',
  imports: [
    Button,
    PrimeTemplate,
    Card
  ],
  templateUrl: './page-home.component.html',
  styleUrl: './page-home.component.css'
})
export class PageHomeComponent implements OnInit {
  models: Model[] = [];

  constructor(private router: Router,
              private apiModelService: ApiHomeModelService) {}

  selectModel(model: Model): void {
    this.router.navigate(['/detail', model.id]);
  }

  formatPrice(price: number | undefined): string {
    if (!price) return 'Precio a consultar';

    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  }

  ngOnInit(): void {
    this.apiModelService.getHomeModels().subscribe(models => this.models = models);
  }
}
