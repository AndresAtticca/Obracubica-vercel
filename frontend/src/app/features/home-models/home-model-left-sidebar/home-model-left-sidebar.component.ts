import {Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output} from '@angular/core';
import {Button} from "primeng/button";
import {Model, Zone } from "../home-model";
import {Subscription} from "rxjs";
import {HomeModelStateService} from "../home-model-state.service";
import {Divider} from "primeng/divider";
import {NavigationExtras, Router} from "@angular/router";

@Component({
    selector: 'app-home-model-left-sidebar',
    imports: [
        Button,
        Divider
    ],
    templateUrl: './home-model-left-sidebar.component.html',
    styleUrl: './home-model-left-sidebar.component.css'
})
export class HomeModelLeftSidebarComponent implements OnInit, OnDestroy {
    model: Model | null = null;
    selectedZone: Zone | null = null;
    private subscriptions = new Subscription();

    constructor(private modelStateService: HomeModelStateService,
                private router: Router) {}

    ngOnInit(): void {
        this.subscriptions.add(
            this.modelStateService.model$.subscribe(model => {
                this.model = model;
            })
        );

        this.subscriptions.add(
            this.modelStateService.selectedZone$.subscribe(zone => {
                this.selectedZone = zone;
            })
        );
    }

    ngOnDestroy(): void {
        this.subscriptions.unsubscribe();
    }

    selectZone(zoneId: string): void {
        this.modelStateService.selectZone(zoneId);
    }

    get modelName(): string {
        return this.model ? this.model.name : 'Cargando...';
    }

    get zones(): Zone[] {
        return this.model ? this.model.zones : [];
    }

    isZoneSelected(zoneId: string): boolean {
        return this.selectedZone ? this.selectedZone.id === zoneId : false;
    }

    navigateToModels(): void {
        this.router.navigate(['/home']);
    }
}
