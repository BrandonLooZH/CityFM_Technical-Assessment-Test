import { TemplateRef } from '@angular/core';

function deriveInitials(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  if (words.length === 1) return words[0].charAt(0).toUpperCase();
  return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
}

export enum E_MetricBlockType {
  summarizedMetricBlock,
  listedMetricBlock,
  customMetricBlock,
}

/** Fields shared by a block and by each list item */
interface I_Visual {
  _ShowIcon?: boolean;
  _Icon?: string;
  _IconColor?: string;
  _IconBackgroundColor?: string;
  _Photo?: string;
  _PhotoAlt?: string;
  _Initials?: string;
  _OnClick?: () => void;
  _OnEdit?: () => void;
}

/* ---------- Summarized value ---------- */

interface I_SummarizedOptions {
  _DisplayTextColor?: string;
  _DisplayTextSize?: string;
}

export interface C_MetricBlockValue_Summarized extends I_SummarizedOptions {}
export class C_MetricBlockValue_Summarized {
  constructor(
    public _DisplayText: string,
    options: I_SummarizedOptions = {},
  ) {
    Object.assign(this, options);
  }
}

/* ---------- Listed value ---------- */

interface I_ListedOptions extends I_Visual {
  _LabelColor?: string;
  _SubLabel?: string;
  _SubLabelColor?: string;
}

export interface C_MetricBlockValue_Listed extends I_ListedOptions {}
export class C_MetricBlockValue_Listed {
  constructor(
    public _Label: string,
    options: I_ListedOptions = {},
  ) {
    Object.assign(this, options);
  }

  get _ResolvedInitials(): string {
    return this._Initials ?? deriveInitials(this._Label);
  }
}

/* ---------- Block ---------- */

interface I_MetricBlockMandatory {
  _Title: string;
  _Value: C_MetricBlockValue_Summarized | C_MetricBlockValue_Listed[];
  _MetricBlockType: E_MetricBlockType;
}

interface I_MetricBlockOptions extends I_Visual {
  _ShowPhoto?: boolean;
  _OnHover?: () => void;
  _OnHoverEnd?: () => void;
  _CustomTemplate?: TemplateRef<any>;
  _ColStart?: number;
  _RowStart?: number;
  _ColSpan?: number;
  _RowSpan?: number;
  _BackgroundColor?: string;
  _TitleSize?: string;
  _ForceNewRow?: boolean;
}

export interface C_MetricBlockDetails extends I_MetricBlockMandatory, I_MetricBlockOptions {}
export class C_MetricBlockDetails {
  constructor(mandatory: I_MetricBlockMandatory, optional: I_MetricBlockOptions = {}) {
    Object.assign(this, mandatory, optional);
    this._ColSpan ??= 1;
    this._RowSpan ??= 1;
    this._ForceNewRow ??= false;
  }

  get _ResolvedInitials(): string {
    return this._Initials ?? deriveInitials(this._Title);
  }

  get _ResolvedPhoto(): string {
    const value = this._Photo;
    if (!value) return '';

    // Raw base64 JPEG starts with "/9j/", so check it first
    if (value.startsWith('/9j/')) return `data:image/jpeg;base64,${value}`;

    // Base64 never contains ".", so an image extension means it's a path
    const isPassThrough =
      /^(data:|https?:\/\/|\/)/.test(value) || /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(value);

    return isPassThrough ? value : `data:image/png;base64,${value}`;
  }
}
