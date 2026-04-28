import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Header } from "../../../../layout/website-layout/header/header";

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, Header],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class Home  {
  
}