import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-policies',
  imports: [RouterModule, RevealOnScrollDirective],
  templateUrl: './policies.html',
  styleUrl: './policies.scss',
})
export class Policies {}
