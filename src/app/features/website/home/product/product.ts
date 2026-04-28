// product.component.ts
import {
  ChangeDetectorRef,
  Component,
  inject,
  NgZone,
  OnInit,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PageHeader } from '../../../../shared/page-header/page-header';
import { ProductService } from '../../../../proxy/services/products';
import { StoreService } from '../../../../proxy/services/stores';
import { PriceTypeService } from '../../../../proxy/services/price-types';
import {
  GetProductListDto,
  CreateProductDto,
  UpdateProductDto,
  AddProductImageDto,
} from '../../../../proxy/dtos/request/products/models';
import {
  ProductListDto,
  ProductDto,
  ProductPriceDto,
  ProductStockDto,
  ProductImageDto,
} from '../../../../proxy/dtos/response/products/models';
import { StoreDto } from '../../../../proxy/dtos/response/stores';
import { PriceTypeDto } from '../../../../proxy/dtos/response/price-types/models';
import { Header } from '../../../../layout/website-layout/header/header';

/** حالة تفاصيل منتج واحد مع تتبع التحميل */
interface ProductDetailState {
  loading: boolean;
  data: ProductDto | null;
  expanded: boolean;
}

/** ملف مع معاينة */
interface SelectedFileWithPreview {
  file: File;
  preview: string;
}

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PageHeader, Header],
  templateUrl: './product.html',
  styleUrls: ['./product.scss'],
})
export class Product implements OnInit {
  private productService = inject(ProductService);
  private storeService = inject(StoreService);
  private priceTypeService = inject(PriceTypeService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('editFileInput') editFileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('modalFileInput') modalFileInput!: ElementRef<HTMLInputElement>;

  // ===== قائمة المنتجات الأساسية =====
  products: ProductListDto[] = [];
  stores: StoreDto[] = [];
  priceTypes: PriceTypeDto[] = [];
  totalCount = 0;
  loading = false;
  submitting = false;
  isExporting = false;

  /** خريطة تحتفظ بتفاصيل كل منتج مفتوح { productId -> ProductDetailState } */
  productDetails: Map<string, ProductDetailState> = new Map();

  // ===== حالة الـ Modals =====
  showModal = false;
  showPriceModal = false;
  showStockModal = false;
  showImageModal = false;
  editingId: string | null = null;
  deleteTargetId: string | null = null;
  showDeleteConfirm = false;
  isAddMode = false;

  selectedProductId: string | null = null;
  selectedProductName = '';
  currentPrices: ProductPriceDto[] = [];
  currentStocks: ProductStockDto[] = [];
  currentImages: ProductImageDto[] = [];

  // ملفات الصور
  selectedFiles: File[] = []; // للإضافة فقط
  editSelectedFiles: File[] = []; // لمودال الصور المنفصل
  modalSelectedFiles: SelectedFileWithPreview[] = []; // للمودال الرئيسي (إضافة/تعديل)
  imageUploading = false;

  // ===== Pagination / Search / Sort =====
  searchTerm = '';
  pageIndex = 0;
  pageSize = 5;
  sortBy = 'name';
  sortDirection: 'asc' | 'desc' = 'asc';

  // ===== Forms =====
  form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(200)]],
    description: [''],
  });

  priceForm: FormGroup = this.fb.group({
    priceTypeId: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(0)]],
  });

  stockForm: FormGroup = this.fb.group({
    storeId: ['', Validators.required],
    quantity: [0, [Validators.required, Validators.min(0)]],
  });

  // ==================== Lifecycle ====================

  ngOnInit(): void {
    this.loadList();
    this.loadStores();
    this.loadPriceTypes();
  }

  // ==================== Data Loading ====================

  loadList(): void {
    this.loading = true;
    this.productDetails.clear();
    this.cdr.markForCheck();

    const input: GetProductListDto = {
      filter: this.searchTerm || undefined,
      sorting: `${this.sortBy} ${this.sortDirection.toUpperCase()}`,
      skipCount: this.pageIndex * this.pageSize,
      maxResultCount: this.pageSize,
    };

    this.productService.getList(input).subscribe({
      next: (res) => {
        this.ngZone.run(() => {
          this.products = res.items ?? [];
          this.totalCount = res.totalCount ?? 0;
          this.loading = false;
          setTimeout(() => {
            this.cdr.markForCheck();
            this.cdr.detectChanges();
          });
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.loading = false;
          setTimeout(() => this.cdr.detectChanges());
        });
      },
    });
  }

  loadStores(): void {
    this.storeService.getList({ maxResultCount: 1000 }).subscribe({
      next: (res) => {
        this.stores = res.items ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  loadPriceTypes(): void {
    this.priceTypeService.getList({ maxResultCount: 1000 }).subscribe({
      next: (res) => {
        this.priceTypes = res.items ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  // ==================== تفاصيل المنتج (Expandable Row) ====================

  toggleProductDetails(productId: string): void {
    const existing = this.productDetails.get(productId);

    if (existing) {
      existing.expanded = !existing.expanded;
      this.cdr.detectChanges();
      return;
    }

    this.productDetails.set(productId, { loading: true, data: null, expanded: true });
    this.cdr.detectChanges();

    this.productService.get(productId).subscribe({
      next: (dto: ProductDto) => {
        this.ngZone.run(() => {
          this.productDetails.set(productId, {
            loading: false,
            data: dto,
            expanded: true,
          });
          this.cdr.detectChanges();
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.productDetails.set(productId, {
            loading: false,
            data: null,
            expanded: true,
          });
          this.cdr.detectChanges();
        });
      },
    });
  }

  isExpanded(productId: string): boolean {
    return this.productDetails.get(productId)?.expanded ?? false;
  }

  isDetailLoading(productId: string): boolean {
    return this.productDetails.get(productId)?.loading ?? false;
  }

  getDetail(productId: string): ProductDto | null {
    return this.productDetails.get(productId)?.data ?? null;
  }

  refreshDetail(productId: string): void {
    const state = this.productDetails.get(productId);
    if (!state) return;

    state.loading = true;
    this.cdr.detectChanges();

    this.productService.get(productId).subscribe({
      next: (dto: ProductDto) => {
        this.ngZone.run(() => {
          this.productDetails.set(productId, {
            loading: false,
            data: dto,
            expanded: true,
          });
          this.cdr.detectChanges();
        });
      },
      error: () => {
        this.ngZone.run(() => {
          if (state) state.loading = false;
          this.cdr.detectChanges();
        });
      },
    });
  }

  // ==================== Search / Sort / Pagination ====================

  onSearch(term: string): void {
    this.searchTerm = term;
    this.pageIndex = 0;
    this.loadList();
  }

  onExport(): void {
    this.isExporting = true;
    setTimeout(() => (this.isExporting = false), 1000);
  }

  changePage(index: number): void {
    this.pageIndex = index;
    this.loadList();
  }

  onSort(column: string): void {
    this.sortDirection =
      this.sortBy === column ? (this.sortDirection === 'asc' ? 'desc' : 'asc') : 'asc';
    this.sortBy = column;
    this.pageIndex = 0;
    this.loadList();
  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  get visiblePages(): number[] {
    const total = this.totalPages;
    const current = this.pageIndex;
    const maxVisible = 5;
    if (total <= maxVisible) return Array.from({ length: total }, (_, i) => i);
    let start = Math.max(0, current - Math.floor(maxVisible / 2));
    let end = start + maxVisible;
    if (end > total) {
      end = total;
      start = Math.max(0, end - maxVisible);
    }
    return Array.from({ length: end - start }, (_, i) => start + i);
  }

  // ==================== Product CRUD ====================

  openAdd(): void {
    this.isAddMode = true;
    this.editingId = null;
    this.form.reset();
    this.currentPrices = [];
    this.currentStocks = [];
    this.currentImages = [];
    this.selectedFiles = [];
    this.modalSelectedFiles = [];
    this.showModal = true;
    this.cdr.detectChanges();
  }

  openEdit(product: ProductListDto): void {
    this.isAddMode = false;
    this.editingId = product.id!;
    this.editSelectedFiles = [];
    this.modalSelectedFiles = [];

    this.productService.get(product.id!).subscribe({
      next: (res: ProductDto) => {
        this.form.patchValue({
          name: res.name ?? '',
          description: res.description ?? '',
        });
        this.currentPrices = res.prices ?? [];
        this.currentStocks = res.stocks ?? [];
        this.currentImages = res.images ?? [];
        this.showModal = true;
        this.cdr.detectChanges();
      },
    });
  }

  closeModal(): void {
    this.showModal = false;
    this.editingId = null;
    this.isAddMode = false;
    this.form.reset();
    this.currentPrices = [];
    this.currentStocks = [];
    this.currentImages = [];
    this.selectedFiles = [];
    this.editSelectedFiles = [];
    this.modalSelectedFiles = [];
    this.cdr.detectChanges();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;

    if (this.isAddMode) {
      const dto: CreateProductDto = {
        name: this.form.value.name,
        description: this.form.value.description || undefined,
        prices: this.currentPrices.map((p) => ({
          priceTypeId: p.priceTypeId!,
          amount: p.amount,
        })),
        stocks: this.currentStocks.map((s) => ({
          storeId: s.storeId!,
          quantity: s.quantity,
        })),
        images: this.modalSelectedFiles.map((item, index) => ({
          file: item.file,
          isMain: index === 0,
        })),
      };

      this.productService.create(dto).subscribe({
        next: () => {
          this.submitting = false;
          this.closeModal();
          this.loadList();
        },
        error: (err) => {
          console.error('Error creating product:', err);
          this.submitting = false;
        },
      });
    } else {
      const dto: UpdateProductDto = {
        name: this.form.value.name,
        description: this.form.value.description || undefined,
        prices: this.currentPrices.map((p) => ({
          priceTypeId: p.priceTypeId!,
          amount: p.amount,
        })),
        stocks: this.currentStocks.map((s) => ({
          storeId: s.storeId!,
          quantity: s.quantity,
        })),
      };

      this.productService.update(this.editingId!, dto).subscribe({
        next: () => {
          // رفع الصور الجديدة إذا وجدت
          if (this.modalSelectedFiles.length > 0 && this.editingId) {
            this.uploadModalImagesAfterSave(this.editingId);
          }
          this.submitting = false;
          if (this.editingId) this.refreshDetail(this.editingId);
          this.closeModal();
          this.loadList();
        },
        error: (err) => {
          console.error('Error updating product:', err);
          this.submitting = false;
        },
      });
    }
  }

  // ==================== Price Management ====================

  openPriceModal(productId: string, productName: string): void {
    this.selectedProductId = productId;
    this.selectedProductName = productName;
    const detail = this.getDetail(productId);
    if (detail) {
      this.currentPrices = detail.prices ?? [];
    } else if (productId && productId !== 'new') {
      this.loadProductDetailsForModal(productId);
    }
    this.priceForm.reset({ amount: 0, priceTypeId: '' });
    this.showPriceModal = true;
    this.cdr.detectChanges();
  }

  closePriceModal(): void {
    this.showPriceModal = false;
    this.selectedProductId = null;
    this.priceForm.reset();
    this.cdr.detectChanges();
  }

  addPrice(): void {
    if (this.priceForm.invalid) {
      this.priceForm.markAllAsTouched();
      return;
    }

    const priceTypeId = this.priceForm.value.priceTypeId;
    if (this.currentPrices.find((p) => p.priceTypeId === priceTypeId)) {
      alert('نوع السعر هذا موجود بالفعل');
      return;
    }

    const priceType = this.priceTypes.find((pt) => pt.id === priceTypeId);
    this.currentPrices = [
      ...this.currentPrices,
      {
        priceTypeId,
        priceTypeName: priceType?.name,
        amount: this.priceForm.value.amount,
      },
    ];
    this.priceForm.reset({ amount: 0, priceTypeId: '' });
    this.cdr.detectChanges();
  }

  removePrice(priceTypeId: string): void {
    if (this.editingId && !this.isAddMode) {
      this.productService.removePrice(this.editingId, priceTypeId).subscribe({
        next: () => {
          this.currentPrices = this.currentPrices.filter((p) => p.priceTypeId !== priceTypeId);
          if (this.editingId) this.refreshDetail(this.editingId);
          this.cdr.detectChanges();
        },
      });
    } else if (this.selectedProductId && this.selectedProductId !== 'new' && !this.isAddMode) {
      this.productService.removePrice(this.selectedProductId, priceTypeId).subscribe({
        next: () => {
          this.currentPrices = this.currentPrices.filter((p) => p.priceTypeId !== priceTypeId);
          this.refreshDetail(this.selectedProductId!);
          this.cdr.detectChanges();
        },
      });
    } else {
      this.currentPrices = this.currentPrices.filter((p) => p.priceTypeId !== priceTypeId);
      this.cdr.detectChanges();
    }
  }

  // ==================== Stock Management ====================

  openStockModal(productId: string, productName: string): void {
    this.selectedProductId = productId;
    this.selectedProductName = productName;
    const detail = this.getDetail(productId);
    if (detail) {
      this.currentStocks = detail.stocks ?? [];
    } else if (productId && productId !== 'new') {
      this.loadProductDetailsForModal(productId);
    }
    this.stockForm.reset({ quantity: 0, storeId: '' });
    this.showStockModal = true;
    this.cdr.detectChanges();
  }

  closeStockModal(): void {
    this.showStockModal = false;
    this.selectedProductId = null;
    this.stockForm.reset();
    this.cdr.detectChanges();
  }

  addStock(): void {
    if (this.stockForm.invalid) {
      this.stockForm.markAllAsTouched();
      return;
    }

    const storeId = this.stockForm.value.storeId;
    if (this.currentStocks.find((s) => s.storeId === storeId)) {
      alert('المخزن موجود بالفعل');
      return;
    }

    const store = this.stores.find((s) => s.id === storeId);
    this.currentStocks = [
      ...this.currentStocks,
      {
        storeId,
        storeName: store?.name,
        quantity: this.stockForm.value.quantity,
      },
    ];
    this.stockForm.reset({ quantity: 0, storeId: '' });
    this.cdr.detectChanges();
  }

  removeStock(storeId: string): void {
    this.currentStocks = this.currentStocks.filter((s) => s.storeId !== storeId);
    this.cdr.detectChanges();
  }

  // ==================== Image Management ====================

  openImageModal(productId: string, productName: string): void {
    this.selectedProductId = productId;
    this.selectedProductName = productName;
    const detail = this.getDetail(productId);
    if (detail) {
      this.currentImages = detail.images ?? [];
    } else {
      this.loadProductDetailsForModal(productId);
    }
    this.showImageModal = true;
    this.cdr.detectChanges();
  }

  closeImageModal(): void {
    this.showImageModal = false;
    this.selectedProductId = null;
    if (this.editFileInput) this.editFileInput.nativeElement.value = '';
    this.cdr.detectChanges();
  }

  // اختيار ملفات للإضافة (وضع الإضافة فقط)
  onAddFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.selectedFiles = Array.from(input.files);
      this.cdr.detectChanges();
    }
  }

  // اختيار ملفات للمودال الرئيسي (إضافة/تعديل)
  onModalFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const files = Array.from(input.files);
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          this.modalSelectedFiles.push({
            file: file,
            preview: e.target?.result as string,
          });
          this.cdr.detectChanges();
        };
        reader.readAsDataURL(file);
      });
    }
    input.value = '';
  }

  // إزالة ملف من قائمة المودال الرئيسي
  removeModalSelectedFile(index: number): void {
    this.modalSelectedFiles.splice(index, 1);
    this.cdr.detectChanges();
  }

  // اختيار ملفات لمودال الصور المنفصل
  onEditFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && this.selectedProductId) {
      this.uploadMultipleImages(Array.from(input.files));
    }
  }

  removeSelectedAddFile(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.cdr.detectChanges();
  }

  // رفع صور متعددة (لمودال الصور المنفصل)
  uploadMultipleImages(files: File[]): void {
    if (!files.length || !this.selectedProductId) return;
    this.imageUploading = true;

    const uploads = files.map((file) => {
      const dto: AddProductImageDto = { file, isMain: false };
      return this.productService.addImage(this.selectedProductId!, dto).toPromise();
    });

    Promise.all(uploads)
      .then(() => {
        this.imageUploading = false;
        this.loadProductDetailsForModal(this.selectedProductId!);
        if (this.selectedProductId) this.refreshDetail(this.selectedProductId);
        if (this.editFileInput) this.editFileInput.nativeElement.value = '';
        this.cdr.detectChanges();
      })
      .catch(() => {
        this.imageUploading = false;
        this.cdr.detectChanges();
      });
  }

  // رفع الصور بعد حفظ المنتج (للتعديل)
  uploadModalImagesAfterSave(productId: string): void {
    if (this.modalSelectedFiles.length === 0) return;
    this.imageUploading = true;

    const uploads = this.modalSelectedFiles.map((item) => {
      const dto: AddProductImageDto = { file: item.file, isMain: false };
      return this.productService.addImage(productId, dto).toPromise();
    });

    Promise.all(uploads)
      .then(() => {
        this.imageUploading = false;
        this.refreshDetail(productId);
        this.cdr.detectChanges();
      })
      .catch(() => {
        this.imageUploading = false;
        this.cdr.detectChanges();
      });
  }

  // تعيين صورة رئيسية (لمودال الصور المنفصل)
  setMainImage(fileName: string): void {
    if (!this.selectedProductId) return;
    this.productService.setMainImage(this.selectedProductId, fileName).subscribe({
      next: () => {
        this.loadProductDetailsForModal(this.selectedProductId!);
        this.refreshDetail(this.selectedProductId!);
        this.cdr.detectChanges();
      },
    });
  }

  // تعيين صورة رئيسية داخل المودال الرئيسي (للتعديل)
  setMainImageInline(fileName: string): void {
    if (!this.editingId) return;

    this.productService.setMainImage(this.editingId, fileName).subscribe({
      next: () => {
        this.currentImages.forEach((img) => {
          img.isMain = img.fileName === fileName;
        });
        this.refreshDetail(this.editingId!);
        this.cdr.detectChanges();
      },
    });
  }

  // حذف صورة (لمودال الصور المنفصل)
  removeImage(fileName: string): void {
    if (!this.selectedProductId) return;
    if (!confirm('هل أنت متأكد من حذف هذه الصورة؟')) return;

    this.productService.removeImage(this.selectedProductId, fileName).subscribe({
      next: () => {
        this.loadProductDetailsForModal(this.selectedProductId!);
        this.refreshDetail(this.selectedProductId!);
        this.cdr.detectChanges();
      },
    });
  }

  // حذف صورة داخل المودال الرئيسي (للتعديل)
  removeImageInline(fileName: string): void {
    if (!this.editingId) return;
    if (!confirm('هل أنت متأكد من حذف هذه الصورة؟')) return;

    this.productService.removeImage(this.editingId, fileName).subscribe({
      next: () => {
        this.currentImages = this.currentImages.filter((img) => img.fileName !== fileName);
        // إذا تم حذف الصورة الرئيسية، جعل أول صورة رئيسية
        const hasMain = this.currentImages.some((img) => img.isMain);
        if (!hasMain && this.currentImages.length > 0) {
          this.setMainImageInline(this.currentImages[0].fileName!);
        }
        this.refreshDetail(this.editingId!);
        this.cdr.detectChanges();
      },
    });
  }

  // ==================== Delete ====================

  confirmDelete(id: string): void {
    this.deleteTargetId = id;
    this.showDeleteConfirm = true;
    this.cdr.detectChanges();
  }

  cancelDelete(): void {
    this.deleteTargetId = null;
    this.showDeleteConfirm = false;
    this.cdr.detectChanges();
  }

  doDelete(): void {
    if (!this.deleteTargetId) return;
    this.productService.delete(this.deleteTargetId).subscribe({
      next: () => {
        this.productDetails.delete(this.deleteTargetId!);
        this.cancelDelete();
        this.loadList();
      },
    });
  }

  // ==================== Helpers ====================

  private loadProductDetailsForModal(productId: string): void {
    this.productService.get(productId).subscribe({
      next: (res: ProductDto) => {
        this.currentPrices = res.prices ?? [];
        this.currentStocks = res.stocks ?? [];
        this.currentImages = res.images ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c.touched);
  }

  isPriceInvalid(field: string): boolean {
    const c = this.priceForm.get(field);
    return !!(c?.invalid && c.touched);
  }

  isStockInvalid(field: string): boolean {
    const c = this.stockForm.get(field);
    return !!(c?.invalid && c.touched);
  }

  getMainImageUrl(mainImage?: string | null): string {
    if (mainImage) return `https://localhost:44347/images/${mainImage}`;
    return '/assets/images/no-image.png';
  }

  getImageUrl(fileName?: string | null): string {
    if (!fileName) return '/assets/images/no-image.png';
    return `https://localhost:44347/images/${fileName}`;
  }

  formatDate(dateStr?: string | null): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleString('ar-EG');
  }
}