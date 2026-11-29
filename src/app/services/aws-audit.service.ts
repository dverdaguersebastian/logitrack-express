import { Injectable, signal } from '@angular/core';
import { PackageStatus, WarehousePackage } from '../models/package.model';

export type CloudConnectionState = 'CONNECTED' | 'LOCAL_EDGE';

export interface AwsAuditRecord {
  readonly eventType: 'PACKAGE_INSPECTION_UPDATE';
  readonly packageId: string;
  readonly trackingCode: string;
  readonly destinationHub: string;
  readonly previousStatus: PackageStatus;
  readonly newStatus: PackageStatus;
  readonly recordedAt: string;
  readonly s3Bucket: string;
  readonly dynamoTable: string;
}

@Injectable({
  providedIn: 'root',
})
export class AwsAuditService {
  private readonly bucketName = 'logitrack-inspection-manifests';
  private readonly tableName = 'LogiTrackPackages';

  readonly cloudStatus = signal<CloudConnectionState>('LOCAL_EDGE');
  readonly syncedEventsCount = signal<number>(0);
  readonly lastSyncedKey = signal<string | null>(null);

  async checkLocalStackHealth(): Promise<void> {
    if (typeof window === 'undefined' || typeof fetch !== 'function') {
      return;
    }
    const host = window.location.hostname;
    const isLocalHost = host === 'localhost' || host === '127.0.0.1';
    if (!isLocalHost) {
      this.cloudStatus.set('LOCAL_EDGE');
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);

    try {
      const response = await fetch('/aws-local/_localstack/health', {
        method: 'GET',
        signal: controller.signal,
      });
      const contentType = response.headers.get('content-type') ?? '';
      if (response.ok && contentType.includes('application/json')) {
        const data = (await response.json()) as { services?: Record<string, string> };
        const s3State = data.services?.['s3'];
        const s3Ready = s3State === 'running' || s3State === 'available' || Boolean(data.services);
        this.cloudStatus.set(s3Ready ? 'CONNECTED' : 'LOCAL_EDGE');
      } else {
        this.cloudStatus.set('LOCAL_EDGE');
      }
    } catch {
      this.cloudStatus.set('LOCAL_EDGE');
    } finally {
      window.clearTimeout(timer);
    }
  }

  async recordInspectionAudit(pkg: WarehousePackage, previousStatus: PackageStatus): Promise<void> {
    if (this.cloudStatus() !== 'CONNECTED' || typeof fetch !== 'function') {
      return;
    }

    const objectKey = `audits/${pkg.trackingCode}-${Date.now()}.json`;
    const payload: AwsAuditRecord = {
      eventType: 'PACKAGE_INSPECTION_UPDATE',
      packageId: pkg.id,
      trackingCode: pkg.trackingCode,
      destinationHub: pkg.destinationHub,
      previousStatus,
      newStatus: pkg.status,
      recordedAt: new Date().toISOString(),
      s3Bucket: this.bucketName,
      dynamoTable: this.tableName,
    };

    try {
      const res = await fetch(`/aws-local/${this.bucketName}/${objectKey}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload, null, 2),
      });

      if (res.ok) {
        this.syncedEventsCount.update((count) => count + 1);
        this.lastSyncedKey.set(objectKey);
      }
    } catch {
      // Mantiene operativa la interfaz industrial incluso ante caida temporal del emulador
    }
  }

  async exportManifestJson(packages: readonly WarehousePackage[]): Promise<string> {
    const manifest = {
      platform: 'LogiTrack Express',
      exportedAt: new Date().toISOString(),
      totalPackages: packages.length,
      packages: packages.map((item) => ({
        ...item,
        timestamp: item.timestamp.toISOString(),
      })),
    };

    const jsonBody = JSON.stringify(manifest, null, 2);

    if (this.cloudStatus() === 'CONNECTED' && typeof fetch === 'function') {
      const key = `shifts/manifest-turno-${Date.now()}.json`;
      try {
        const res = await fetch(`/aws-local/${this.bucketName}/${key}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: jsonBody,
        });
        if (res.ok) {
          this.syncedEventsCount.update((count) => count + 1);
          this.lastSyncedKey.set(key);
        }
      } catch {
        // Fallback a descarga local
      }
    }

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const blob = new Blob([jsonBody], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `logitrack-manifest-${new Date().toISOString().slice(0, 10)}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
    }

    return jsonBody;
  }
}
