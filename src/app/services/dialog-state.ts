import { signal } from '@angular/core';

export type DialogMode = 'create' | 'view' | 'edit' | 'delete';

/** Which dialog is open, and for which item. */
export class DialogState<T> {
  private _Mode = signal<DialogMode | null>(null);
  private _Item = signal<T | null>(null);

  readonly mode = this._Mode.asReadonly();
  readonly item = this._Item.asReadonly();

  open(mode: DialogMode, item: T | null = null): void {
    this._Item.set(item);
    this._Mode.set(mode);
  }

  close(): void {
    this._Mode.set(null);
    this._Item.set(null);
  }
}
