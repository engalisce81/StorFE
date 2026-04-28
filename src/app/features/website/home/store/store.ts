import { ChangeDetectorRef, Component, inject, NgZone, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PageHeader } from '../../../../shared/page-header/page-header';
import { StoreService } from '../../../../proxy/services/stores';

import { FormsModule } from '@angular/forms';
import { Header } from "../../../../layout/website-layout/header/header";
import { GetStoreListDto, CreateStoreDto, UpdateStoreDto } from '../../../../proxy/dtos/request/stores';
import { StoreDto } from '../../../../proxy/dtos/response/stores';

@Component({
  selector: 'app-store',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, PageHeader, Header],
  templateUrl: './store.html',
  styleUrls: ['./store.scss'],
})
export class Store implements OnInit {
  private storeService = inject(StoreService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  stores: StoreDto[] = [];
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
    name: ['', [Validators.required, Validators.minLength(2)]],
    location: ['']
  });

  ngOnInit(): void {
    this.loadList();
  }

  loadList(): void {
    this.loading = true;
    this.cdr.markForCheck();

    const input: GetStoreListDto = {
      filter: this.searchTerm || undefined,
      sorting: `${this.sortBy} ${this.sortDirection.toUpperCase()}`,
      skipCount: this.pageIndex * this.pageSize,
      maxResultCount: this.pageSize
    };

    this.storeService.getList(input).subscribe({
      next: res => {
        this.ngZone.run(() => {
          this.stores = res.items ?? [];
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

  openEdit(store: StoreDto): void {
    this.isAddMode = false;
    this.editingId = store.id!;
    this.form.patchValue({
      name: store.name ?? '',
      location: store.location ?? ''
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
      const dto: CreateStoreDto = {
        name: this.form.value.name,
        location: this.form.value.location || undefined
      };

      this.storeService.create(dto).subscribe({
        next: () => {
          this.submitting = false;
          this.closeModal();
          this.loadList();
        },
        error: () => (this.submitting = false)
      });
    } else {
      const dto: UpdateStoreDto = {
        name: this.form.value.name,
        location: this.form.value.location || undefined
      };

      this.storeService.update(this.editingId!, dto).subscribe({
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
    this.storeService.delete(this.deleteTargetId).subscribe({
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

    // تحويل إلى string صراحة ثم إلى Date
    const dateValue = typeof dateStr === 'string' ? dateStr : String(dateStr);
    const date = new Date(dateValue);

    // التحقق من صحة التاريخ
    if (isNaN(date.getTime())) return '-';

    return date.toLocaleString('ar-EG');
  }
}