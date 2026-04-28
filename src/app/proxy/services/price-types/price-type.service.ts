import { RestService, Rest } from '@abp/ng.core';
import type { PagedResultDto } from '@abp/ng.core';
import { Injectable, inject } from '@angular/core';
import type { CreatePriceTypeDto, GetPriceTypeListDto, UpdatePriceTypeDto } from '../../dtos/request/price-types/models';
import type { PriceTypeDto } from '../../dtos/response/price-types/models';

@Injectable({
  providedIn: 'root',
})
export class PriceTypeService {
  private restService = inject(RestService);
  apiName = 'Default';
  

  create = (input: CreatePriceTypeDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PriceTypeDto>({
      method: 'POST',
      url: '/api/app/price-types',
      body: input,
    },
    { apiName: this.apiName,...config });
  

  delete = (id: string, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>({
      method: 'DELETE',
      url: `/api/app/price-types/${id}`,
    },
    { apiName: this.apiName,...config });
  

  get = (id: string, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PriceTypeDto>({
      method: 'GET',
      url: `/api/app/price-types/${id}`,
    },
    { apiName: this.apiName,...config });
  

  getList = (input: GetPriceTypeListDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PagedResultDto<PriceTypeDto>>({
      method: 'GET',
      url: '/api/app/price-types',
      params: { filter: input.filter, sorting: input.sorting, skipCount: input.skipCount, maxResultCount: input.maxResultCount },
    },
    { apiName: this.apiName,...config });
  

  update = (id: string, input: UpdatePriceTypeDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PriceTypeDto>({
      method: 'PUT',
      url: `/api/app/price-types/${id}`,
      body: input,
    },
    { apiName: this.apiName,...config });
}