import {Component, Input} from '@angular/core';
import {Card} from "primeng/card";
import {Divider} from "primeng/divider";
import {Model, Variable, Zone} from "../home-model";

interface ZonePriceDetail {
  zone: Zone;
  variables: VariablePriceDetail[];
  totalPrice: number;
  expanded: boolean;
}

interface VariablePriceDetail {
  variable: Variable;
  selectedOptionName: string;
  price: number;
}

@Component({
  selector: 'app-model-price-summary',
  imports: [
    Card,
    Divider
  ],
  templateUrl: './model-price-summary.component.html',
  styleUrl: './model-price-summary.component.css'
})
export class ModelPriceSummaryComponent {
  @Input() model: Model | null = null;
  expandedZones: Set<string> = new Set();

  get zonePriceDetails(): ZonePriceDetail[] {
    if (!this.model) return [];

    return this.model.zones.map(zone => {
      const variables: VariablePriceDetail[] = zone.variables
          .map(variable => {
            const selectedOption = variable.options.find(opt => opt.selected);
            return {
              variable,
              selectedOptionName: selectedOption?.name || 'Sin seleccionar',
              price: selectedOption?.price || 0
            };
          })
          .filter(v => v.price > 0);

      const totalPrice = variables.reduce((sum, v) => sum + v.price, 0);

      return {
        zone,
        variables,
        totalPrice,
        expanded: this.expandedZones.has(zone.id)
      };
    });
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  }

  get totalPrice(): number {
    return this.zonePriceDetails.reduce((sum, zone) => sum + zone.totalPrice, this.model?.price ?? 0);
  }

  toggleZoneExpansion(zoneDetail: ZonePriceDetail): void {
    if (this.expandedZones.has(zoneDetail.zone.id)) {
      this.expandedZones.delete(zoneDetail.zone.id);
    } else {
      this.expandedZones.add(zoneDetail.zone.id);
    }
  }

  isZoneExpanded(zoneId: string): boolean {
    return this.expandedZones.has(zoneId);
  }

  expandAll(): void {
    if (!this.model) return;
    const allZoneIds = this.model.zones.map(zone => zone.id);
    this.expandedZones = new Set(allZoneIds);
  }

  collapseAll(): void {
    this.expandedZones.clear();
  }
}
