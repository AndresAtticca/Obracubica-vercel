import {
  OnInit, OnDestroy, ElementRef, Renderer2, NgZone, ChangeDetectorRef,
  ViewChild, Directive, Input
} from '@angular/core';

declare var createUnityInstance: any;

export interface UnityConfig {
  dataUrl: string;
  frameworkUrl: string;
  codeUrl: string;
  streamingAssetsUrl?: string;
  companyName?: string;
  productName?: string;
  productVersion?: string;
  [key: string]: any;
}

@Directive()
export abstract class BaseUnityComponent implements OnInit, OnDestroy {

  @ViewChild('unityContainer') protected unityContainerRef!: ElementRef<HTMLDivElement>;

  public unityInstance: any;
  public isLoading: boolean = true;
  public loadingProgress: number = 0;
  protected scriptElement?: HTMLScriptElement;

  protected abstract unityLoaderPath: string;
  protected abstract unityBuildName: string;
  protected abstract getUnityConfig(): UnityConfig;

  constructor(
      protected renderer: Renderer2,
      protected ngZone: NgZone,
      protected cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadUnityScript();
  }

  protected loadUnityScript(): void {
    console.log(`[${this.unityBuildName}] Cargando script de Unity desde: ${this.unityLoaderPath}`);
    this.scriptElement = this.renderer.createElement('script');
    this.scriptElement!.src = this.unityLoaderPath;
    this.scriptElement!.onload = () => {
      console.log(`[${this.unityBuildName}] Script de Unity cargado exitosamente.`);
      this.launchUnity();
    };
    this.scriptElement!.onerror = (error) => {
      console.error(`[${this.unityBuildName}] Error al cargar el script Unity Loader:`, error);
      this.isLoading = false;
      this.onUnityError('Error al cargar el script del loader de Unity.');
    };
    this.renderer.appendChild(document.body, this.scriptElement!);
  }

  protected launchUnity(): void {
    if (!this.unityContainerRef || !this.unityContainerRef.nativeElement) {
      console.error(`[${this.unityBuildName}] El contenedor de Unity no está disponible en el DOM.`);
      this.isLoading = false;
      this.onUnityError('El contenedor de Unity no está disponible.');
      return;
    }

    const canvasEl = this.unityContainerRef.nativeElement.querySelector<HTMLCanvasElement>('#unity-canvas');
    if (!canvasEl) {
      console.error(`[${this.unityBuildName}] El elemento canvas #unity-canvas no se encontró.`);
      this.isLoading = false;
      this.onUnityError('El elemento canvas no se encontró.');
      return;
    }

    const config = this.getUnityConfig();
    if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      this.unityContainerRef.nativeElement.className = config['mobileClassName'] || "unity-mobile";
      if(canvasEl) canvasEl.className = config['mobileCanvasClassName'] || "unity-mobile";
    } else {
      this.unityContainerRef.nativeElement.className = config['desktopClassName'] || "unity-desktop";
    }


    const loadingBar = this.unityContainerRef.nativeElement.querySelector<HTMLDivElement>("#unity-loading-bar");
    if (loadingBar) {
      loadingBar.style.display = "block";
    }

    this.ngZone.runOutsideAngular(() => {
      createUnityInstance(canvasEl, config, (progress: number) => {
        this.ngZone.run(() => {
          this.loadingProgress = progress * 100;
          this.onUnityProgress(this.loadingProgress); // Hook para la clase hija
          const progressBarFull = this.unityContainerRef.nativeElement.querySelector<HTMLDivElement>("#unity-progress-bar-full");
          if (progressBarFull) {
            progressBarFull.style.width = this.loadingProgress + "%";
          }
        });
      }).then((instance: any) => {
        this.ngZone.run(() => {
          this.unityInstance = instance;
          this.isLoading = false;
          console.log(`[${this.unityBuildName}] Instancia de Unity creada y lista.`);
          if (loadingBar) {
            loadingBar.style.display = "none";
          }
          this.onUnityInstanceCreated(instance);
        });
      }).catch((message: string) => {
        this.ngZone.run(() => {
          console.error(`[${this.unityBuildName}] Error al instanciar Unity: ${message}`);
          this.isLoading = false;
          if (loadingBar) {
            loadingBar.style.display = "none";
          }
          this.onUnityError(message);
        });
      });
    });
  }

  ngOnDestroy(): void {
    if (this.unityInstance) {
      this.unityInstance.Quit().then(() => {
        console.log(`[${this.unityBuildName}] Instancia de Unity destruida correctamente.`);
      }).catch((err: any) => {
        console.error(`[${this.unityBuildName}] Error al intentar destruir la instancia de Unity:`, err);
      });
      this.unityInstance = null;
    }
    if (this.scriptElement && this.scriptElement.parentNode) {
      this.renderer.removeChild(document.body, this.scriptElement!);
      this.scriptElement = undefined;
    }
    console.log(`[${this.unityBuildName}] Componente destruido.`);
  }

  public setUnityFullscreen(): void {
    if (this.unityInstance) {
      this.unityInstance.SetFullscreen(1);
    } else {
      console.warn(`[${this.unityBuildName}] Intento de poner pantalla completa pero la instancia de Unity no está lista.`);
    }
  }

  public sendUnityMessage(gameObjectName: string, methodName: string, value?: string | number | object): void {
    if (!this.unityInstance) {
      console.error(`[${this.unityBuildName}] La instancia de Unity no está lista para enviar mensajes.`);
      return;
    }

    let messageValue: string | number;

    if (typeof value === 'object') {
      messageValue = JSON.stringify(value);
    } else if (value === undefined) {
      this.unityInstance.SendMessage(gameObjectName, methodName);
      console.log(`[${this.unityBuildName}] Mensaje enviado a Unity: ${gameObjectName}.${methodName}()`);
      return;
    } else {
      messageValue = value as string | number;
    }

    try {
      this.unityInstance.SendMessage(gameObjectName, methodName, messageValue);
      console.log(`[${this.unityBuildName}] Mensaje enviado a Unity: ${gameObjectName}.${methodName}('${messageValue}')`);
    } catch (error) {
      console.error(`[${this.unityBuildName}] Error al enviar mensaje a Unity:`, error);
    }
  }


  protected onUnityInstanceCreated(instance: any): void {
  }

  protected onUnityError(message: string): void {
  }

  protected onUnityProgress(progress: number): void {
  }
}
