import { inject, Injectable } from '@angular/core';
import { ConfigService } from './config.service';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { ResourceSet, ResourceQuery, Resource, ResourceVirtualMachine } from '@rork8s/ror-resources/models';

@Injectable({
  providedIn: 'root',
})
export class Resourcesv2Service {
  private configService = inject(ConfigService);
  private httpClient = inject(HttpClient);

  constructor() {}

  getResources(resourceQuery: ResourceQuery): Observable<ResourceSet> {
    const queryBase64 = btoa(JSON.stringify(resourceQuery));
    const url = `${this.configService.config.rorApi}/v2/resources?query=${queryBase64}`;
    return this.httpClient.get<ResourceSet>(url).pipe(
      map((resources) => {
        if (!resources) {
          return null;
        }
        return resources;
      }),
    );
  }

  getResourcesById(uid: string): Observable<Resource> {
    const url = `${this.configService.config.rorApi}/v2/resources/uid/${uid}`;
    return this.httpClient.get<Resource[]>(url).pipe(
      map((resources: Resource[]) => {
        if (!resources || resources?.length !== 1) {
          console.error('Resource not found');
          return null;
        }
        return resources[0];
      }),
    );
  }

  updateResourceSet(uid: string, resource: ResourceSet): Observable<ResourceSet> {
    const url = `${this.configService.config.rorApi}/v2/resources`;
    return this.httpClient.post<ResourceSet>(url, resource).pipe(
      map((updatedResource) => {
        if (!updatedResource) {
          return null;
        }
        return updatedResource;
      }),
    );
  }

  deleteResourceSet(uid: string): Observable<void> {
    const url = `${this.configService.config.rorApi}/v2/resources/uid/${uid}`;
    return this.httpClient.delete<void>(url).pipe(
      map(() => {
        return;
      }),
    );
  }

  createResourceSet(resourceSet: ResourceSet): Observable<ResourceSet> {
    const url = `${this.configService.config.rorApi}/v2/resources`;
    return this.httpClient.post<ResourceSet>(url, resourceSet).pipe(
      map((createdResource) => {
        if (!createdResource) {
          return null;
        }
        return createdResource;
      }),
    );
  }
}
