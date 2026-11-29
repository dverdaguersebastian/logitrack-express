import { describe, expect, it, beforeEach } from 'vitest';
import { Injector, runInInjectionContext } from '@angular/core';
import { PackageService } from './package.service';
import { AwsAuditService } from './aws-audit.service';

describe('PackageService', () => {
  let service: PackageService;

  beforeEach(() => {
    const injector = Injector.create({
      providers: [
        { provide: AwsAuditService, useClass: AwsAuditService },
        { provide: PackageService, useClass: PackageService },
      ],
    });
    service = runInInjectionContext(injector, () => injector.get(PackageService));
  });

  it('should initialize with 8 packages and compute initial metrics', () => {
    expect(service.packages().length).toBe(8);
    expect(service.metrics()).toEqual({
      total: 8,
      inTransit: 5,
      inspected: 2,
      rejected: 1,
      criticalPending: 2,
    });
  });

  it('should filter reactively by trackingCode and priority using computed signals', () => {
    service.setSearchQuery('ltk-4821');
    expect(service.filteredPackages().length).toBe(1);
    expect(service.filteredPackages()[0]?.trackingCode).toBe('LTK-4821-ES');

    service.setSearchQuery('');
    service.setPriorityFilter('CRITICAL');
    expect(service.filteredPackages().length).toBe(3);
    expect(service.filteredPackages().every((p) => p.priority === 'CRITICAL')).toBe(true);
  });

  it('should immutably update package status and recalculate metrics', () => {
    const target = service.packages().find((p) => p.trackingCode === 'LTK-4821-ES');
    expect(target).toBeDefined();

    const beforeRef = service.packages();
    service.updatePackageStatus(target!.id, 'INSPECTED');
    const afterRef = service.packages();

    expect(afterRef).not.toBe(beforeRef);
    expect(afterRef.find((p) => p.id === target!.id)?.status).toBe('INSPECTED');
    expect(service.metrics().inspected).toBe(3);
    expect(service.metrics().inTransit).toBe(4);
    expect(service.metrics().criticalPending).toBe(1);
  });
});
