import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonBadge, IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, closeCircleOutline, cubeOutline, warningOutline } from 'ionicons/icons';
import { PackageStatus, WarehousePackage } from '../../models/package.model';

@Component({
  selector: 'app-package-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IonBadge, IonButton, IonIcon],
  templateUrl: './package-card.component.html',
  styleUrls: ['./package-card.component.scss'],
})
export class PackageCardComponent {
  @Input({ required: true }) pkg!: WarehousePackage;

  @Output() readonly statusChange = new EventEmitter<{
    id: string;
    newStatus: PackageStatus;
  }>();

  constructor() {
    addIcons({
      checkmarkCircleOutline,
      closeCircleOutline,
      cubeOutline,
      warningOutline,
    });
  }

  markInspected(): void {
    this.statusChange.emit({
      id: this.pkg.id,
      newStatus: 'INSPECTED',
    });
  }

  markRejected(): void {
    this.statusChange.emit({
      id: this.pkg.id,
      newStatus: 'REJECTED',
    });
  }

  get statusLabel(): string {
    switch (this.pkg.status) {
      case 'INSPECTED':
        return 'INSPECCIONADO';
      case 'REJECTED':
        return 'RECHAZADO';
      default:
        return 'EN TRÁNSITO';
    }
  }

  get priorityLabel(): string {
    switch (this.pkg.priority) {
      case 'CRITICAL':
        return 'CRÍTICA';
      case 'LOW':
        return 'BAJA';
      default:
        return 'ESTÁNDAR';
    }
  }
}
