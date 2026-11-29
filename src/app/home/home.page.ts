import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonBadge,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonList,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonTitle,
  IonToolbar,
  SearchbarCustomEvent,
  SegmentCustomEvent,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  cloudDoneOutline,
  downloadOutline,
  funnelOutline,
  layersOutline,
  refreshOutline,
  searchOutline,
} from 'ionicons/icons';
import { PackageCardComponent } from '../components/package-card/package-card.component';
import { PackageStatus } from '../models/package.model';
import { AwsAuditService } from '../services/aws-audit.service';
import { PackageService, PriorityFilter } from '../services/package.service';

@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    IonBadge,
    IonButton,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonItemOption,
    IonItemOptions,
    IonItemSliding,
    IonLabel,
    IonList,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonToolbar,
    PackageCardComponent,
  ],
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {
  readonly packageService = inject(PackageService);
  readonly awsAudit = inject(AwsAuditService);

  constructor() {
    addIcons({
      cloudDoneOutline,
      downloadOutline,
      funnelOutline,
      layersOutline,
      refreshOutline,
      searchOutline,
    });
  }

  ngOnInit(): void {
    void this.awsAudit.checkLocalStackHealth();
  }

  onSearchInput(event: SearchbarCustomEvent): void {
    const raw = event.detail.value ?? '';
    this.packageService.setSearchQuery(raw);
  }

  onPriorityChange(event: SegmentCustomEvent): void {
    const value = (event.detail.value as PriorityFilter | undefined) ?? 'ALL';
    this.packageService.setPriorityFilter(value);
  }

  onStatusChange(event: { id: string; newStatus: PackageStatus }): void {
    this.packageService.updatePackageStatus(event.id, event.newStatus);
  }

  onSlideStatus(
    id: string,
    newStatus: PackageStatus,
    slidingItem: IonItemSliding,
  ): void {
    this.packageService.updatePackageStatus(id, newStatus);
    void slidingItem.close();
  }

  onExportManifest(): void {
    void this.awsAudit.exportManifestJson(this.packageService.packages());
  }
}
