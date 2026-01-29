import {Directive, TemplateRef, ViewContainerRef, computed, effect, inject, signal, Input} from '@angular/core';
import { AuthorizationService } from '../../core/auth/authorization.service';

@Directive({
  selector: '[ifCan],[ifCanAny],[ifCanAll]',
  standalone: true
})
export class IfCanDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly authorization = inject(AuthorizationService);

  private readonly single = signal<string | null>(null);
  private readonly any = signal<string[] | null>(null);
  private readonly all = signal<string[] | null>(null);
  private readonly mode = signal<'single' | 'any' | 'all' | null>(null);

  private hasView = false;

  @Input()
  set ifCan(permission: string) {
    this.single.set(permission);
    this.mode.set('single');
  }

  @Input()
  set ifCanAny(permissions: string[] | undefined) {
    this.any.set(permissions ?? null);
    this.mode.set('any');
  }

  @Input()
  set ifCanAll(permissions: string[] | undefined) {
    this.all.set(permissions ?? null);
    this.mode.set('all');
  }

  private readonly isAllowed = computed(() => {
    const mode = this.mode();
    if (!mode) return true;

    if (mode === 'single') {
      const value = this.single();
      if (!value) return true;
      return this.authorization.can(value);
    }

    if (mode === 'any') {
      const value = this.any();
      return this.authorization.canAny(value ?? []);
    }

    const value = this.all();
    return this.authorization.canAll(value ?? []);
  });

  constructor() {
    effect(() => {
      const allowed = this.isAllowed();
      if (allowed && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (!allowed && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }
}
