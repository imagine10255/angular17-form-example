import { Directive, EventEmitter, inject, OnDestroy, OnInit, Output } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

/**
 * 表單驗證送出 Directive
 * 攔截 ngSubmit，自動 markAllAsTouched 並驗證，通過後才 emit 表單值
 *
 * @example
 * ```html
 * <form [formGroup]="form" formValidSubmit (validSubmit)="onSubmit($event)">
 * ```
 */
@Directive({
  selector: '[formValidSubmit]',
  standalone: true,
})
export class FormValidSubmitDirective<T extends Record<string, unknown> = Record<string, unknown>> implements OnInit, OnDestroy {
  /** 表單驗證通過時觸發，帶出表單資料 */
  @Output() validSubmit = new EventEmitter<T>();

  private formGroupDirective = inject(FormGroupDirective);
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.formGroupDirective.ngSubmit
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.handleSubmit());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * 攔截送出事件，驗證通過才 emit 表單值
   */
  private handleSubmit(): void {
    const form = this.formGroupDirective.form;
    form.markAllAsTouched();
    form.updateValueAndValidity();

    if (form.valid) {
      this.validSubmit.emit(form.getRawValue() as T);
    }
  }
}
