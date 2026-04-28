import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterModule } from '@angular/router';

export interface NavItem {
  id: string;
  label: string;
  icon: string;   // Font Awesome class
  route?: string;
  accent?: boolean;
}


@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {




  isCollapsed = signal(false);
  activeItem  = signal('add');

  navItems: NavItem[] = [
    { id: 'home',      label: 'الرئيسية',              icon: 'fa-solid fa-house',           route: '/dashboard/home'          },
     ];

  toggleSidebar(): void {
    this.isCollapsed.update(v => !v);
  }

  setActive(id: string): void {
    this.activeItem.set(id);
  }

  logout(): void {
    console.log('Logging out...');
  }
}



