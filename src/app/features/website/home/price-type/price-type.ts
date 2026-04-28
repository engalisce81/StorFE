// price-type.component.ts
import { ChangeDetectorRef, Component, inject, NgZone, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PageHeader } from '../../../../shared/page-header/page-header';
import { PriceTypeService } from '../../../../proxy/services/price-types';
import { GetPriceTypeListDto, CreatePriceTypeDto, UpdatePriceTypeDto } from '../../../../proxy/dtos/request/price-types/models';
import { PriceTypeDto } from '../../../../proxy/dtos/response/price-types/models';
import { Header } from "../../../../layout/website-layout/header/header";

@Component({
  selector: 'app-price-type',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PageHeader, Header],
  templateUrl: './price-type.html',
  styleUrls: ['./price-type.scss'],
})
export class PriceType implements OnInit {
  private priceTypeService = inject(PriceTypeService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  priceTypes: PriceTypeDto[] = [];
  totalCount = 0;
  loading = false;
  submitting = false;
  isExporting = false;
  sortBy: string = 'name';
  sortDirection: 'asc' | 'desc' = 'asc';
  showModal = false;
  editingId: string | null = null;
  deleteTargetId: string | null = null;
  showDeleteConfirm = false;
  isAddMode = false;

  searchTerm = '';
  pageIndex = 0;
  pageSize = 5;

  form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    description: ['']
  });

  ngOnInit(): void {
    this.loadList();
  }

  loadList(): void {
    this.loading = true;
    this.cdr.markForCheck();

    const input: GetPriceTypeListDto = {
      filter: this.searchTerm || undefined,
      sorting: `${this.sortBy} ${this.sortDirection.toUpperCase()}`,
      skipCount: this.pageIndex * this.pageSize,
      maxResultCount: this.pageSize
    };

    this.priceTypeService.getList(input).subscribe({
      next: res => {
        this.ngZone.run(() => {
          this.priceTypes = res.items ?? [];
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

  private downloadFile(blob: Blob, fileName: string): void {
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.URL.revokeObjectURL(url);
  }

  onSearch(term: string): void {
    this.searchTerm = term;
    this.pageIndex = 0;
    this.loadList();
  }

  onExport(): void {
    // يمكن إضافة منطق التصدير هنا إذا كان متاحاً في الـ API
    this.isExporting = true;
    // مثال: this.priceTypeService.exportList(...).subscribe(...)
    setTimeout(() => {
      this.isExporting = false;
    }, 1000);
  }

  changePage(index: number): void {
    this.pageIndex = index;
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

  openAdd(): void {
    this.isAddMode = true;
    this.editingId = null;
    this.form.reset();
    this.showModal = true;
    this.cdr.detectChanges();
  }

  openEdit(priceType: PriceTypeDto): void {
    this.isAddMode = false;
    this.editingId = priceType.id!;
    this.form.patchValue({
      name: priceType.name ?? '',
      description: priceType.description ?? ''
    });
    this.showModal = true;
    this.cdr.detectChanges();
  }

  closeModal(): void {
    this.showModal = false;
    this.editingId = null;
    this.isAddMode = false;
    this.form.reset();
    this.cdr.detectChanges();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;

    if (this.isAddMode) {
      const dto: CreatePriceTypeDto = {
        name: this.form.value.name,
        description: this.form.value.description || undefined
      };

      this.priceTypeService.create(dto).subscribe({
        next: () => {
          this.submitting = false;
          this.closeModal();
          this.loadList();
        },
        error: () => (this.submitting = false)
      });
    } else {
      const dto: UpdatePriceTypeDto = {
        name: this.form.value.name,
        description: this.form.value.description || undefined
      };

      this.priceTypeService.update(this.editingId!, dto).subscribe({
        next: () => {
          this.submitting = false;
          this.closeModal();
          this.loadList();
        },
        error: () => (this.submitting = false)
      });
    }
  }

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
    this.priceTypeService.delete(this.deleteTargetId).subscribe({
      next: () => {
        this.cancelDelete();
        this.loadList();
      }
    });
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c.touched);
  }

  onSort(column: string): void {
    this.sortDirection = this.sortBy === column ? (this.sortDirection === 'asc' ? 'desc' : 'asc') : 'asc';
    this.sortBy = column;
    this.pageIndex = 0;
    this.loadList();
  }

  formatDate(dateStr?: string | null): string {
    if (!dateStr) return '-';
    const dateValue = typeof dateStr === 'string' ? dateStr : String(dateStr);
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleString('ar-EG');
  }
}