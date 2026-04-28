import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '@abp/ng.core';
import { AuthHandlerService } from '../../../core/handlers/auth-handler-service';
import { BlobOptions } from 'buffer';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private router = inject(Router);
  authHandlerService      = inject(AuthHandlerService);

  isMenuOpen          = false;
  isUserDropdownOpen  = false;

  toggleMenu()         { this.isMenuOpen = !this.isMenuOpen; }
  closeMenu()          { this.isMenuOpen = false; }

  toggleUserDropdown() { this.isUserDropdownOpen = !this.isUserDropdownOpen; }
  closeUserDropdown()  { this.isUserDropdownOpen = false; }

  get isLogin():boolean{
    return this.authHandlerService.getAccessToken() !== null;
  }
  logout() {
    this.authHandlerService.logout();
    this.closeMenu();
    this.closeUserDropdown();
    this.router.navigate(['/account/login']);
  }
}