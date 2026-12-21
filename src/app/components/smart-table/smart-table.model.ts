import { TemplateRef } from '@angular/core';

export class C_DisplayField {
  _ColumnName: string;
  _ColumnValue: string;
  _Template?: TemplateRef<unknown>;

  constructor(columnName: string, columnValue: string, template?: TemplateRef<unknown>) {
    this._ColumnName = columnName;
    this._ColumnValue = columnValue;
    this._Template = template;
  }
}

export class C_SmartTableButton {
  _Text: string;
  _Click: () => void;

  constructor(text: string, click: () => void = () => {}) {
    this._Text = text;
    this._Click = click;
  }
}
