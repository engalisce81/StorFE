import { RestService, Rest } from '@abp/ng.core';
import type { PagedResultDto } from '@abp/ng.core';
import { Injectable, inject } from '@angular/core';
import type {
  AddProductImageDto,
  CreateProductDto,
  GetProductListDto,
  SetProductPriceDto,
  SetProductStockDto,
  UpdateProductDto,
} from '../../dtos/request/products/models';
import type { ProductDto, ProductListDto } from '../../dtos/response/products/models';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private restService = inject(RestService);
  apiName = 'Default';

  // ─── GET /api/app/products/{id} ───────────────────────────────────────────
  get = (id: string, config?: Partial<Rest.Config>) =>
    this.restService.request<any, ProductDto>(
      {
        method: 'GET',
        url: `/api/app/products/${id}`,
      },
      { apiName: this.apiName, ...config }
    );

  // ─── GET /api/app/products ────────────────────────────────────────────────
  getList = (input: GetProductListDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PagedResultDto<ProductListDto>>(
      {
        method: 'GET',
        url: '/api/app/products',
        params: {
          filter: input.filter,
          storeId: input.storeId,
          sorting: input.sorting,
          skipCount: input.skipCount,
          maxResultCount: input.maxResultCount,
        },
      },
      { apiName: this.apiName, ...config }
    );

  // ─── POST /api/app/products  [FromForm] ───────────────────────────────────
  /**
   * الـ Backend يستخدم [FromForm] مع ASP.NET Core model binding.
   * يجب إرسال المصفوفات بصيغة indexed form fields:
   *   prices[0].priceTypeId  |  prices[0].amount
   *   stocks[0].storeId      |  stocks[0].quantity
   *   images[0].file         |  images[0].isMain
   */
  create = (input: CreateProductDto, config?: Partial<Rest.Config>) => {
    const formData = new FormData();

    // الحقول النصية
    formData.append('name', input.name);
    if (input.description) {
      formData.append('description', input.description);
    }

    // الأسعار — indexed form fields (لا JSON.stringify)
    (input.prices ?? []).forEach((price, i) => {
      formData.append(`prices[${i}].priceTypeId`, price.priceTypeId);
      formData.append(`prices[${i}].amount`, String(price.amount ?? 0));
    });

    // المخزون — indexed form fields
    (input.stocks ?? []).forEach((stock, i) => {
      formData.append(`stocks[${i}].storeId`, stock.storeId);
      formData.append(`stocks[${i}].quantity`, String(stock.quantity ?? 0));
    });

    // الصور — ملف + isMain لكل صورة
    (input.images ?? []).forEach((image, i) => {
      formData.append(`images[${i}].file`, image.file);
      formData.append(`images[${i}].isMain`, String(image.isMain ?? false));
    });

    return this.restService.request<any, ProductDto>(
      {
        method: 'POST',
        url: '/api/app/products',
        body: formData,
        // لا تضع Content-Type يدوياً — المتصفح يضيف boundary تلقائياً مع FormData
      },
      { apiName: this.apiName, ...config }
    );
  };

  // ─── PUT /api/app/products/{id}  [FromBody] JSON ──────────────────────────
  update = (id: string, input: UpdateProductDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, ProductDto>(
      {
        method: 'PUT',
        url: `/api/app/products/${id}`,
        body: input,
      },
      { apiName: this.apiName, ...config }
    );

  // ─── DELETE /api/app/products/{id} ───────────────────────────────────────
  delete = (id: string, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: `/api/app/products/${id}`,
      },
      { apiName: this.apiName, ...config }
    );

  // ─── PUT /api/app/products/{id}/prices  [FromBody] ───────────────────────
  /**
   * يضيف سعراً أو يحدّثه — يُرسل SetProductPriceDto كـ JSON body.
   * Backend: product.AddOrUpdatePrice(input.PriceTypeId, input.Amount)
   */
  setPrice = (id: string, input: SetProductPriceDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, ProductDto>(
      {
        method: 'PUT',
        url: `/api/app/products/${id}/prices`,
        body: input,
      },
      { apiName: this.apiName, ...config }
    );

  // ─── DELETE /api/app/products/{id}/prices/{priceTypeId} ──────────────────
  removePrice = (id: string, priceTypeId: string, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: `/api/app/products/${id}/prices/${priceTypeId}`,
      },
      { apiName: this.apiName, ...config }
    );

  // ─── PUT /api/app/products/{id}/stocks  [FromBody] ───────────────────────
  /**
   * يضيف مخزوناً أو يحدّثه — يُرسل SetProductStockDto كـ JSON body.
   * Backend: product.AddOrUpdateStock(input.StoreId, input.Quantity)
   */
  setStock = (id: string, input: SetProductStockDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, ProductDto>(
      {
        method: 'PUT',
        url: `/api/app/products/${id}/stocks`,
        body: input,
      },
      { apiName: this.apiName, ...config }
    );

  // ─── POST /api/app/products/{id}/images  [FromForm] ──────────────────────
  /**
   * الـ Backend يتوقع [FromForm] AddProductImageDto:
   *   - File   (IFormFile)
   *   - IsMain (bool)
   * الكود القديم كان يرسل input.file مباشرة كـ body — خطأ.
   * الصحيح: FormData تحتوي على file + isMain.
   */
  addImage = (id: string, input: AddProductImageDto, config?: Partial<Rest.Config>) => {
    const formData = new FormData();
    formData.append('file', input.file);
    formData.append('isMain', String(input.isMain ?? false));

    return this.restService.request<any, ProductDto>(
      {
        method: 'POST',
        url: `/api/app/products/${id}/images`,
        body: formData,
      },
      { apiName: this.apiName, ...config }
    );
  };

  // ─── PUT /api/app/products/{id}/images/{fileName}/main ───────────────────
  setMainImage = (id: string, fileName: string, config?: Partial<Rest.Config>) =>
    this.restService.request<any, ProductDto>(
      {
        method: 'PUT',
        url: `/api/app/products/${id}/images/${encodeURIComponent(fileName)}/main`,
      },
      { apiName: this.apiName, ...config }
    );

  // ─── DELETE /api/app/products/{id}/images/{fileName} ─────────────────────
  removeImage = (id: string, fileName: string, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: `/api/app/products/${id}/images/${encodeURIComponent(fileName)}`,
      },
      { apiName: this.apiName, ...config }
    );
}