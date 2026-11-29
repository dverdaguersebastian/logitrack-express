import { Injectable, computed, inject, signal } from '@angular/core';
import {
  PackagePriority,
  PackageStatus,
  WarehouseMetrics,
  WarehousePackage,
} from '../models/package.model';
import { AwsAuditService } from './aws-audit.service';

export type PriorityFilter = 'ALL' | PackagePriority;

const INITIAL_MOCK_PACKAGES: readonly WarehousePackage[] = [
  {
    id: 'a7c3f8b2-4e11-4d8a-9c52-1b8e9a3d1001',
    trackingCode: 'LTK-4821-ES',
    destinationHub: 'MAD-COSLADA-HUB01',
    weightKg: 14.8,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:15:00Z'),
  },
  {
    id: 'b2d9e4a1-6c33-4a7b-8f12-2d9f4b5e2002',
    trackingCode: 'LTK-9034-ES',
    destinationHub: 'BCN-ZAL-PORT04',
    weightKg: 6.4,
    priority: 'STANDARD',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-29T07:22:00Z'),
  },
  {
    id: 'c8f1a7d3-9b55-4e2c-a314-3e7c1d6f3003',
    trackingCode: 'LTK-1150-ES',
    destinationHub: 'VLC-RIBARROJA-02',
    weightKg: 22.1,
    priority: 'CRITICAL',
    status: 'REJECTED',
    timestamp: new Date('2026-11-29T07:28:00Z'),
  },
  {
    id: 'd4e6b2c8-1a77-4f9d-b425-4f8d2e7a4004',
    trackingCode: 'LTK-7742-ES',
    destinationHub: 'SVQ-AEROPUERTO-03',
    weightKg: 3.2,
    priority: 'LOW',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:35:00Z'),
  },
  {
    id: 'e9a2c5f4-3d99-4b1e-c536-5a9e3f8b5005',
    trackingCode: 'LTK-3309-ES',
    destinationHub: 'BIO-APARCAMIENTO-05',
    weightKg: 18.5,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:41:00Z'),
  },
  {
    id: 'f1b8d6e0-5f22-4c3a-d647-6b0f4a9c6006',
    trackingCode: 'LTK-6198-ES',
    destinationHub: 'ZAZ-PLAZA-LOG01',
    weightKg: 9.75,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:49:00Z'),
  },
  {
    id: '03c7e9a5-7a44-4d5b-e758-7c1a5b0d7007',
    trackingCode: 'LTK-2045-ES',
    destinationHub: 'AGP-GUADALHORCE-02',
    weightKg: 4.9,
    priority: 'LOW',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-29T07:54:00Z'),
  },
  {
    id: '15d4f1b7-8c66-4e7c-f869-8d2b6c1e8008',
    trackingCode: 'LTK-8510-ES',
    destinationHub: 'LIS-ALVERCA-HUB02',
    weightKg: 11.3,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T08:02:00Z'),
  },
];

@Injectable({
  providedIn: 'root',
})
export class PackageService {
  private readonly awsAudit = inject(AwsAuditService);

  private readonly _packages = signal<readonly WarehousePackage[]>(INITIAL_MOCK_PACKAGES);
  readonly searchQuery = signal<string>('');
  readonly priorityFilter = signal<PriorityFilter>('ALL');
  readonly liveAnnouncement = signal<string>('');

  readonly packages = this._packages.asReadonly();

  readonly filteredPackages = computed<readonly WarehousePackage[]>(() => {
    const normalizedQuery = this.searchQuery().trim().toUpperCase();
    const activePriority = this.priorityFilter();

    return this._packages().filter((pkg) => {
      const matchesPriority = activePriority === 'ALL' || pkg.priority === activePriority;
      if (!matchesPriority) {
        return false;
      }
      if (normalizedQuery.length === 0) {
        return true;
      }
      return (
        pkg.trackingCode.toUpperCase().includes(normalizedQuery) ||
        pkg.destinationHub.toUpperCase().includes(normalizedQuery)
      );
    });
  });

  readonly metrics = computed<WarehouseMetrics>(() => {
    const items = this._packages();
    let inTransit = 0;
    let inspected = 0;
    let rejected = 0;
    let criticalPending = 0;

    for (const item of items) {
      if (item.status === 'IN_TRANSIT') {
        inTransit += 1;
        if (item.priority === 'CRITICAL') {
          criticalPending += 1;
        }
      } else if (item.status === 'INSPECTED') {
        inspected += 1;
      } else if (item.status === 'REJECTED') {
        rejected += 1;
      }
    }

    return {
      total: items.length,
      inTransit,
      inspected,
      rejected,
      criticalPending,
    };
  });

  setSearchQuery(query: string): void {
    this.searchQuery.set(query);
  }

  setPriorityFilter(priority: PriorityFilter): void {
    this.priorityFilter.set(priority);
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.priorityFilter.set('ALL');
    this.liveAnnouncement.set('Filtros restablecidos. Mostrando todos los paquetes.');
  }

  updatePackageStatus(id: string, newStatus: PackageStatus): void {
    let targetAfterUpdate: WarehousePackage | undefined;
    let previousStatus: PackageStatus | undefined;

    this._packages.update((current) =>
      current.map((pkg) => {
        if (pkg.id !== id) {
          return pkg;
        }
        previousStatus = pkg.status;
        targetAfterUpdate = {
          ...pkg,
          status: newStatus,
          timestamp: new Date(),
        };
        return targetAfterUpdate;
      }),
    );

    if (targetAfterUpdate && previousStatus) {
      const statusLabel =
        newStatus === 'INSPECTED'
          ? 'inspeccionado'
          : newStatus === 'REJECTED'
            ? 'rechazado'
            : 'en tránsito';
      this.liveAnnouncement.set(
        `Paquete ${targetAfterUpdate.trackingCode} actualizado a ${statusLabel}.`,
      );
      void this.awsAudit.recordInspectionAudit(targetAfterUpdate, previousStatus);
    }
  }

  resetDemoData(): void {
    this._packages.set(INITIAL_MOCK_PACKAGES);
    this.resetFilters();
  }
}
