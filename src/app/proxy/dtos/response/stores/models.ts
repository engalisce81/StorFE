import type { AuditedEntityDto } from '@abp/ng.core';

export interface StoreDto extends AuditedEntityDto<string> {
  name?: string;
  location?: string;
}
