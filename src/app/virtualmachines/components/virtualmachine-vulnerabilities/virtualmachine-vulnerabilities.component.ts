import { Component, inject, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Observable, map } from 'rxjs';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { TooltipModule } from 'primeng/tooltip';
import { ConfigService } from '../../../core/services/config.service';
import { Resourcesv2Service } from '../../../core/services/resourcesv2.service';
import { Resource, ResourceQuery, ResourceSet } from '@rork8s/ror-resources/models';


@Component({
  selector: 'app-virtualmachine-vulnerabilities',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    TableModule,
    TabsModule,
    TooltipModule,
    DecimalPipe,
    DatePipe,
    UpperCasePipe
  ],
  templateUrl: './virtualmachine-vulnerabilities.component.html',
  styleUrl: './virtualmachine-vulnerabilities.component.scss',
})
export class VirtualmachineVulnerabilitiesComponent implements OnChanges {
  @Input() resource: Resource | undefined;

  vulnerabilityRows$: Observable<{ id: string }[]> | undefined;
  vulnerabilityInfo$: Observable<Resource | null> | undefined;

  loading = false;

  rows: number;
  rowsPerPage: number[];

  private resourcesv2Service = inject(Resourcesv2Service);
  private configService = inject(ConfigService);

  constructor() {
    this.rows = this.configService.config.rows;
    this.rowsPerPage = this.configService.config.rowsPerPage;
  }

  ngOnChanges(changes: SimpleChanges): void {
    const resourceChange = changes['resource'];

    if (resourceChange) {
      const currentUid = resourceChange.currentValue?.metadata?.uid;
      const previousUid = resourceChange.previousValue?.metadata?.uid;

      // Check if we have a UID, and if it is actually different from the last one
      if (currentUid && currentUid !== previousUid) {
        this.fetchVulnerabilities(currentUid);
      }
    }
  }

  private fetchVulnerabilities(vmUid: string) {
    console.log('Fetching vulnerabilities for VM UID:', vmUid);
    this.loading = true;

    const query: ResourceQuery = {
      versionkind: {
        Group: 'vitistack.io',
        Version: 'v1alpha1',
        Kind: 'VirtualMachineVulnerabilityInfo',
      },
      filters: [
        {
          field: 'rormeta.ownerref.uid',
          value: vmUid,
          type: 'VirtualMachineVulnerabilityInfo',
          operator: 'eq',
        },
      ],
      limit: 1,
    };

    this.vulnerabilityInfo$ = this.resourcesv2Service.getResources(query).pipe(
      map((set: ResourceSet) => (set?.resources?.length ? set.resources[0] : null))
    );

    this.vulnerabilityRows$ = this.vulnerabilityInfo$.pipe(
      map((info) => {
        this.loading = false;
        const cves = info?.virtualmachinevulnerabilityinfo?.status?.cves;
        return cves ? cves.map((cve) => ({ id: cve })) : [];
      })
    );
  }

  getSeverityColorClass(severity: string | undefined): string {
    if (!severity) return 'bg-gray-500';
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-700';
      case 'high': return 'bg-orange-600';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  }

  getSeverityTextColor(severity: string | undefined): string {
    if (!severity) return 'text-gray-500';
    switch (severity.toLowerCase()) {
      case 'critical': return 'text-red-700';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-blue-500';
      default: return 'text-gray-500';
    }
  }
}
