import { Component, input, model } from '@angular/core';

let nextId = 0;

@Component({
  selector: 'app-collapsible-section',
  templateUrl: './collapsible-section.html',
  styleUrl: './collapsible-section.css',
})
export class CollapsibleSection {
  title = input.required<string>();
  open = model(true);

  protected readonly _BodyId = `collapsible-body-${nextId++}`;
}
