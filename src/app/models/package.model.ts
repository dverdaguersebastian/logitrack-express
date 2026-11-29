export type PackagePriority = 'CRITICAL' | 'STANDARD' | 'LOW';

export type PackageStatus = 'IN_TRANSIT' | 'INSPECTED' | 'REJECTED';

export interface WarehousePackage {
  readonly id: string;
  readonly trackingCode: string;
  readonly destinationHub: string;
  readonly weightKg: number;
  readonly priority: PackagePriority;
  readonly status: PackageStatus;
  readonly timestamp: Date;
}

export interface PackageStatusChangeEvent {
  readonly id: string;
  readonly newStatus: PackageStatus;
}

export interface WarehouseMetrics {
  readonly total: number;
  readonly inTransit: number;
  readonly inspected: number;
  readonly rejected: number;
  readonly criticalPending: number;
}
