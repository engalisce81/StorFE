// page-header.ts
import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './page-header.html',
  styleUrls: ['./page-header.scss'],
})
export class PageHeader {
  @Input() title: string = 'الصفحة';
  @Input() description: string = '';
  @Input() iconClass: string = 'fa-solid fa-folder-open';
  @Input() iconBgColor: string = 'var(--primary)';

  @Input() showSearch: boolean = true;
  @Input() searchPlaceholder: string = 'بحث...';
  @Input() showAddButton: boolean = true;
  @Input() addButtonText: string = 'إضافة جديد';
  
  @Input() showExportButton: boolean = false;
  @Input() exportButtonText: string = 'تصدير';
  @Input() isExporting: boolean = false;

  @Input() showDateRangeFilter: boolean = false;

  @Output() searchChange = new EventEmitter<string>();
  @Output() addClick = new EventEmitter<void>();
  @Output() exportClick = new EventEmitter<void>();
  @Output() dateRangeChange = new EventEmitter<{ from: string; to: string }>();

  fromDate: string = '';
  toDate: string = '';

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchChange.emit(input.value);
  }

  onAdd(): void {
    this.addClick.emit();
  }

  onExport(): void {
    this.exportClick.emit();
  }

  onDateChange(): void {
    this.dateRangeChange.emit({ from: this.fromDate, to: this.toDate });
  }

  clearDates(): void {
    this.fromDate = '';
    this.toDate = '';
    this.dateRangeChange.emit({ from: '', to: '' });
  }
}