// src/app/components/unity-placeholder/unity-placeholder.component.ts
import {
    Component, ElementRef, Renderer2, NgZone, ChangeDetectorRef, ViewChild, Output, EventEmitter
} from '@angular/core';
import { NgStyle } from "@angular/common";
import { BaseUnityComponent, UnityConfig } from "../../../shared/unity/base-unity/base-unity.component"; // Ajusta la ruta si es necesario
import { environment } from '../../../../environments/environment'; // Ajusta la ruta si es necesario

interface UnityWarning {
    message: string;
    style: { [key: string]: string };
}

@Component({
    selector: 'app-unity-placeholder',
    standalone: true,
    imports: [NgStyle],
    templateUrl: './unity-placeholder.component.html',
    styleUrls: ['./unity-placeholder.component.css']
})
export class UnityPlaceholderComponent extends BaseUnityComponent {

    @ViewChild('unityContainer', { static: true })
    public override unityContainerRef!: ElementRef<HTMLDivElement>;
    @Output() onLoaded : EventEmitter<any> = new EventEmitter();

    protected override unityLoaderPath: string = environment.unity.loaderPath;
    protected override unityBuildName: string = environment.unity.buildName;

    public productName: string;
    public companyName: string;
    public warningMessages: UnityWarning[] = [];

    constructor(
        renderer: Renderer2,
        ngZone: NgZone,
        cdRef: ChangeDetectorRef
    ) {
        super(renderer, ngZone, cdRef);
        this.productName = environment.unity.productName;
        this.companyName = environment.unity.companyName;
    }

    protected override getUnityConfig(): UnityConfig {
        const envUnityConfig = environment.unity;
        const unityBaseUrl = envUnityConfig.baseUrl;
        const unityBuildUrl = `${unityBaseUrl}/${envUnityConfig.buildDirectoryName}`;

        const config: UnityConfig = {
            dataUrl: `${unityBuildUrl}/${envUnityConfig.dataFileName}`,
            frameworkUrl: `${unityBuildUrl}/${envUnityConfig.frameworkFileName}`,
            codeUrl: `${unityBuildUrl}/${envUnityConfig.codeFileName}`,
            streamingAssetsUrl: `${unityBaseUrl}/${envUnityConfig.streamingAssetsDirectoryName}`,
            companyName: envUnityConfig.companyName,
            productName: envUnityConfig.productName,
            productVersion: envUnityConfig.productVersion,
            showBanner: this.unityShowBanner.bind(this)
        };

        this.productName = config.productName!;
        this.companyName = config.companyName!;

        return config;
    }

    public unityShowBanner(msg: string, type?: 'error' | 'warning'): void {
        this.ngZone.run(() => {
            let style: { [key: string]: string } = { padding: '10px', margin: '5px 0', color: 'white' };
            if (type === 'error') { style['background'] = 'red'; }
            else if (type === 'warning') { style['background'] = 'yellow'; style['color'] = 'black'; }
            else { style['background'] = 'rgba(0,0,0,0.7)'; }
            this.warningMessages.push({ message: msg, style: style });
            this.cdRef.detectChanges();
            if (type !== 'error') {
                setTimeout(() => {
                    this.warningMessages.shift();
                    this.cdRef.detectChanges();
                }, 5000);
            }
        });
    }

    protected override onUnityInstanceCreated(instance: any): void {
        super.onUnityInstanceCreated(instance);
        this.onLoaded.emit(instance);
    }

    protected override onUnityError(message: string): void {
        this.unityShowBanner(`Error de Unity: ${message}`, 'error');
    }

    public sendData(data:string): void {
        this.sendUnityMessage("JsAPI", "UpdateState", data);
    }
}
