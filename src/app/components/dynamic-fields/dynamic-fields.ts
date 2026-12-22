import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FormFieldSchema, TaskForm } from '../../services/task-form.model';

let nextId = 0;

/** Renders the given schema fields against a form. Shows each field's error once it is touched. */
@Component({
  selector: 'app-dynamic-fields',
  imports: [ReactiveFormsModule],
  templateUrl: './dynamic-fields.html',
  styleUrl: './dynamic-fields.css',
})
export class DynamicFields {
  form = input.required<TaskForm>();
  fields = input.required<readonly FormFieldSchema[]>();

  private readonly _Prefix = `field-${nextId++}`;

  protected id(field: FormFieldSchema): string {
    return `${this._Prefix}-${field.name}`;
  }

  protected error(field: FormFieldSchema): string {
    const control = this.form().controls[field.name];
    if (!control.invalid || !(control.touched || control.dirty)) return '';
    if (control.hasError('required')) return `${field.label} is required.`;
    if (control.hasError('minlength')) {
      return `${field.label} must be at least ${field.minLength} characters.`;
    }
    return 'Invalid value.';
  }
}
