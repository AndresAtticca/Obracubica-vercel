import {Component, OnInit} from '@angular/core';
import {ApiUsersService} from "../../../shared/api/api.users.service";
import {User} from "../../../features/users/user";
import {DatePipe, JsonPipe} from "@angular/common";
import {TableModule} from "primeng/table";
import {Tag} from "primeng/tag";
import {Tooltip} from "primeng/tooltip";
import {MessageService} from "primeng/api";
import {LoadingComponent} from "../../../features/common/loading/loading.component";
import {Toast} from "primeng/toast";
import {ApiHomeModelService} from "../../../shared/api/api.home-model.service";
import {Chip} from "primeng/chip";
import {Popover} from "primeng/popover";
import {UserHomeConfiguration} from "../../../features/home-models/home-model";
import {NavigationExtras, Router} from "@angular/router";

@Component({
  selector: 'app-admin-page-users',
  imports: [
    TableModule,
    DatePipe,
    Tag,
    Tooltip,
    LoadingComponent,
    Toast,
    JsonPipe,
    Chip,
    Popover
  ],
  providers: [MessageService],
  templateUrl: './admin-page-users.component.html',
  styleUrl: './admin-page-users.component.css'
})
export class AdminPageUsersComponent implements OnInit {

  public users: User[] = [];
  public isLoading: boolean = false;

  public selectedUser: User | null = null;

  constructor(private usersService: ApiUsersService,
              private homeModelService: ApiHomeModelService,
              private messageService: MessageService,
              private router: Router) {
  }

  ngOnInit(): void {
    this.isLoading = true;
    this.usersService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        if(this.users) {
          this.users.forEach(user => {
            this.homeModelService.getAllUserHomeConfigurations(user.id).subscribe(configurations => {
               user.addConfigurations(configurations);
            });
          })
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar usuarios. Prueba de nuevo.'
        });
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  navigateToReport(configuration: UserHomeConfiguration){
    console.log(configuration);

    const navigationExtras: NavigationExtras = {};
    navigationExtras.queryParams = {configId: configuration.id};
    this.router.navigate(['/reports', configuration.modelId], navigationExtras).then(() => window.location.reload());
  }
}
