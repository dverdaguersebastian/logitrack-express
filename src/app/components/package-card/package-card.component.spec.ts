import { describe, expect, it, vi } from 'vitest';
import { PackageCardComponent } from './package-card.component';
import { WarehousePackage } from '../../models/package.model';

describe('PackageCardComponent', () => {
  const samplePkg: WarehousePackage = {
    id: 'a7c3f8b2-4e11-4d8a-9c52-1b8e9a3d1001',
    trackingCode: 'LTK-4821-ES',
    destinationHub: 'MAD-COSLADA-HUB01',
    weightKg: 14.8,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:15:00Z'),
  };

  it('should emit INSPECTED statusChange event with package id when markInspected is called', () => {
    const component = new PackageCardComponent();
    component.pkg = samplePkg;
    const emitSpy = vi.spyOn(component.statusChange, 'emit');

    component.markInspected();

    expect(emitSpy).toHaveBeenCalledTimes(1);
    expect(emitSpy).toHaveBeenCalledWith({
      id: samplePkg.id,
      newStatus: 'INSPECTED',
    });
  });

  it('should emit REJECTED statusChange event with package id when markRejected is called', () => {
    const component = new PackageCardComponent();
    component.pkg = samplePkg;
    const emitSpy = vi.spyOn(component.statusChange, 'emit');

    component.markRejected();

    expect(emitSpy).toHaveBeenCalledTimes(1);
    expect(emitSpy).toHaveBeenCalledWith({
      id: samplePkg.id,
      newStatus: 'REJECTED',
    });
  });

  it('should return localized Spanish labels for status and priority', () => {
    const component = new PackageCardComponent();
    component.pkg = samplePkg;
    expect(component.statusLabel).toBe('EN TRÁNSITO');
    expect(component.priorityLabel).toBe('CRÍTICA');
  });
});
