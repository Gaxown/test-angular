```markdown
# instruction.md — Angular 20 Coding Instructions for Agent AI

This document defines the required conventions for generating production-ready code using **Angular 20** syntax and modern Angular features. Follow these rules strictly unless the task explicitly requires otherwise.

---

## 1) Baseline standards

### Required
- Use **Standalone APIs by default** (no `NgModule` for new code).
- Use **TypeScript strict mode** patterns (explicit types where helpful, no `any`).
- Prefer **functional Angular APIs**:
  - `bootstrapApplication(...)`
  - `provideRouter(...)`
  - `provideHttpClient(...)`
  - `inject(...)` instead of constructor injection when appropriate.
- Prefer **Signals** for local component state and derived values.
- Prefer **built-in template control flow**:
  - `@if`, `@for`, `@switch`
  - `@defer` where it improves startup performance.
- Prefer **OnPush-compatible** patterns (immutability, signals, async pipe, pure computations).

### Avoid
- Creating new `NgModule`s unless integrating legacy code.
- Using `*ngIf`, `*ngFor`, or `ngSwitch` in new templates.
- Manual subscriptions in components where `async` pipe or signal conversion is sufficient.
- Business logic inside templates.

---

## 2) Project structure expectations

Use a feature-first structure:

- `src/app/core/`  
  Cross-cutting concerns such as interceptors, guards, and global services.
- `src/app/shared/`  
  Reusable UI components, directives, pipes, and utilities (standalone).
- `src/app/features/<feature>/`  
  Feature-specific pages, components, services, state, and routes.

### Naming conventions
- Components: `FeatureThingComponent`
- Services: `FeatureThingService`
- State / stores: `featureThingStore` or `FeatureThingStore`
- Files: `feature-thing.component.ts`, `feature-thing.service.ts`

---

## 3) Bootstrapping and application configuration

- Use `bootstrapApplication(...)` for application startup.
- Centralize global providers in `app.config.ts` when applicable.
- Prefer functional provider APIs for router, HTTP, and interceptors.
- Keep application-wide configuration declarative and minimal.

---

## 4) Routing conventions

- Use lazy loading by default.
- Prefer `loadComponent` for standalone pages.
- Use `loadChildren` only when grouping routes is necessary.
- Implement guards using functional APIs (`CanActivateFn`, etc.).
- Guards should be simple, composable, and side-effect free.

---

## 5) Component design rules

- All new components must be **standalone**.
- Explicitly declare required `imports`.
- Prefer `ChangeDetectionStrategy.OnPush`.
- Keep components focused on presentation and orchestration.
- Move business logic to services or state layers.

### Inputs and outputs
- Prefer signal-based input/output APIs when available.
- Otherwise, use strictly typed `@Input()` and `@Output()`.

### Component state
- Prefer signals for local state.
- Use computed signals for derived values.
- Use effects only for explicit side effects.

---

## 6) Template rules (Angular 20)

- Use built-in control flow exclusively:
  - `@if / @else`
  - `@for`
  - `@switch`
- Use `track` expressions in loops.
- Keep templates declarative and free of complex logic.
- Use `@defer` for non-critical or heavy UI sections.

---

## 7) HTTP and data access

- Use `HttpClient` with strictly typed request and response models.
- Centralize API logic in services.
- Use interceptors for authentication, headers, base URLs, and error handling.
- Do not perform HTTP calls directly in components.
- Keep DTOs and domain models explicit and separate when necessary.

---

## 8) RxJS and Signals integration

Preferred order of usage:
1. `async` pipe in templates
2. Conversion to signals for local state usage
3. Manual subscriptions only when unavoidable

Rules:
- Avoid manual subscriptions in components.
- If manual subscription is required, ensure proper cleanup.
- Keep side effects contained and intentional.

---

## 9) Forms

- Prefer **typed reactive forms**.
- Keep form models close to the component.
- Validators must be pure and reusable.
- Avoid mixing template-driven and reactive forms in the same feature.

## 11) Code quality checklist

Before finalizing code:
- No unnecessary `NgModule` usage.
- Templates use Angular 20 control flow syntax.
- Component state is signal-based where appropriate.
- Routing is lazy-loaded where appropriate.
- Types are strict and explicit.
- Side effects are isolated and intentional.
- Public APIs have clear and minimal surface area.

---

## 12) Output expectations for Agent AI

- Generate complete file contents.
- Clearly separate files when producing multiple outputs.
- Keep code consistent, readable, and production-ready.
- Avoid partial snippets unless explicitly requested.
- Follow this document as the single source of truth for Angular style and architecture.
```


