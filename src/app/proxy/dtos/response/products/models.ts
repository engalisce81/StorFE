import type { AuditedEntityDto, EntityDto } from '@abp/ng.core';

export interface ProductDto extends AuditedEntityDto<string> {
  name?: string;
  description?: string;
  prices?: ProductPriceDto[];
  stocks?: ProductStockDto[];
  images?: ProductImageDto[];
}

export interface ProductImageDto {
  id?: string;
  fileName?: string;
  isMain?: boolean;
}

export interface ProductListDto extends EntityDto<string> {
  name?: string;
  description?: string;
  totalStock?: number;
  mainImage?: string;
}

export interface ProductPriceDto {
  priceTypeId?: string;
  priceTypeName?: string;
  amount?: number;
}

export interface ProductStockDto {
  storeId?: string;
  storeName?: string;
  quantity?: number;
}
