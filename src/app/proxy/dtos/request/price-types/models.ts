import type { PagedAndSortedResultRequestDto } from '@abp/ng.core';

export interface CreatePriceTypeDto {
  name: string;
  description?: string;
}

export interface GetPriceTypeListDto extends PagedAndSortedResultRequestDto {
  filter?: string;
}

export interface UpdatePriceTypeDto {
  name: string;
  description?: string;
}
