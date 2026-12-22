import { AfterViewInit, Component, ElementRef, input, output, viewChild } from '@angular/core';

let nextId = 0;

/**
 * Modal built on the native <dialog>: the browser keeps focus inside it, closes it on Esc,
 * and returns focus to the button that opened it. Render it with @if to open it.
 */
@Component({
  selector: 'app-popup',
  templateUrl: './popup.html',
  styleUrl: './popup.css',
})
export class Popup implements AfterViewInit {
  title = input.required<string>();
  width = input('36rem');
  closed = output<void>();

  private _Dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  protected readonly _TitleId = `popup-title-${nextId++}`;

  ngAfterViewInit(): void {
    const dialog = this._Dialog().nativeElement;
    if (dialog.open) return;
    // jsdom (unit tests) has no showModal
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  close(): void {
    const dialog = this._Dialog().nativeElement;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      dialog.dispatchEvent(new Event('close'));
    }
  }

  /** A click on the backdrop lands on the <dialog> itself, not on its content */
  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === this._Dialog().nativeElement) this.close();
  }

  protected onClosed(): void {
    this.closed.emit();
  }
}
