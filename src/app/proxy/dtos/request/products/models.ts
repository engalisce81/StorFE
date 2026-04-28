import type { IFormFile } from '../../../microsoft/asp-net-core/http/models';
import type { PagedAndSortedResultRequestDto } from '@abp/ng.core';

export interface AddProductImageDto {
  file: File;
  isMain?: boolean;
}

export interface CreateProductDto {
  name: string;
  description?: string;
  prices?: SetProductPriceDto[];
  stocks?: SetProductStockDto[];
  images?: AddProductImageDto[];
}

export interface GetProductListDto extends PagedAndSortedResultRequestDto {
  filter?: string;
  storeId?: string | null;
}

export interface SetProductPriceDto {
  priceTypeId: string;
  amount?: number;
}

export interface SetProductStockDto {
  storeId: string;
  quantity?: number;
}

export interface UpdateProductDto {
  name: string;
  description?: string;
  prices?: SetProductPriceDto[];
  stocks?: SetProductStockDto[];
}
