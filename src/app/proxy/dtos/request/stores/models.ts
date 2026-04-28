import type { PagedAndSortedResultRequestDto } from '@abp/ng.core';

export interface CreateStoreDto {
  name: string;
  location?: string;
}

export interface GetStoreListDto extends PagedAndSortedResultRequestDto {
  filter?: string;
}

export interface UpdateStoreDto {
  name: string;
  location?: string;
}
