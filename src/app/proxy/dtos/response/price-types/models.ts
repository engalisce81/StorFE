import type { EntityDto } from '@abp/ng.core';

export interface PriceTypeDto extends EntityDto<string> {
  name?: string;
  description?: string;
}
