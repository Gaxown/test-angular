# 📚 Tricol Frontend — Deep Dive Handbook

## Angular 20+ | Signals | Standalone Components | RxJS

> **A comprehensive technical reference based entirely on actual code from this repository.**
> Every example, pattern, and diagram reflects the real implementation.

---

## 📑 Table of Contents

| #   | Section                                                       | Description                                   |
| --- | ------------------------------------------------------------- | --------------------------------------------- |
| 1   | [App Overview](#1-app-overview)                               | High-level architecture and feature map       |
| 2   | [Boot & Runtime](#2-boot--runtime)                            | Application bootstrap and initialization flow |
| 3   | [Standalone Components](#3-standalone-component-architecture) | Modern Angular component patterns             |
| 4   | [Routing Deep Dive](#4-routing-deep-dive)                     | Complete route structure and lazy loading     |
| 5   | [Signals (Core Focus)](#5-signals-core-focus)                 | Comprehensive signals guide                   |
| 6   | [RxJS Patterns](#6-rxjs-patterns)                             | Observables and their integration             |
| 7   | [Dependency Injection](#7-dependency-injection--providers)    | DI system and provider configuration          |
| 8   | [HTTP & API Layer](#8-http--api-layer)                        | HTTP client, interceptors, and services       |
| 9   | [Templates & Rendering](#9-templates--rendering)              | Angular control flow and template syntax      |
| 10  | [Reactive Forms](#10-reactive-forms)                          | Form handling and validation                  |
| 11  | [Cross-Cutting Concerns](#11-cross-cutting-concerns)          | Auth, guards, permissions                     |
| 12  | [Testing](#12-testing)                                        | Test setup and patterns                       |
| 13  | [Build & Tooling](#13-build--tooling)                         | Configuration and build system                |
| 14  | [Performance Review](#14-performance-review)                  | Optimization strategies                       |
| 15  | [Debugging Playbook](#15-debugging-playbook)                  | Common issues and solutions                   |
| 16  | [Glossary](#16-glossary)                                      | Key terms and concepts                        |
| 17  | [14-Day Learning Plan](#17-14-day-learning-plan)              | Structured study guide                        |

---

## 1. App Overview

### 1.1 What is Tricol Frontend?

**Tricol Frontend** is an Angular 20+ enterprise application for supplier and inventory management. It features:

- **User Authentication** — Login, registration, session management with HTTP-only cookies
- **Role-Based Access Control (RBAC)** — Permission-based UI rendering and route guards
- **CRUD Operations** — Suppliers, Products, Orders management
- **Admin Panel** — User management with role/permission assignment
- **Pagination** — Server-side pagination with signal-based state management

### 1.2 Technology Stack

| Category         | Technology                               |
| ---------------- | ---------------------------------------- |
| Framework        | Angular 20.3+                            |
| State Management | Angular Signals + Custom PaginationStore |
| Styling          | Tailwind CSS 4.x + DaisyUI               |
| HTTP             | Angular HttpClient with `fetch()`        |
| Notifications    | ngx-toastr                               |
| Charts           | ECharts 6.x                              |
| Reactive         | RxJS 7.8                                 |
| Testing          | Jasmine + Karma                          |

### 1.3 Feature Map

```mermaid
flowchart TB
    subgraph PUBLIC["🌐 Public Zone"]
        LANDING["Landing Page<br/>/"]
        LOGIN["Login<br/>/auth/login"]
        REGISTER["Register<br/>/auth/register"]
        PENDING["Pending Approval<br/>/auth/pending-approval"]
    end

    subgraph PROTECTED["🔒 Protected Zone"]
        PROFILE["Profile<br/>/profile"]

        subgraph BUSINESS["📦 Business Features"]
            SUPPLIERS["Suppliers<br/>/suppliers<br/>FOURNISSEUR_READ"]
            PRODUCTS["Products<br/>/products<br/>PRODUIT_READ"]
            ORDERS["Orders<br/>/orders<br/>COMMANDE_READ"]
        end

        subgraph ADMIN["👤 Admin Area"]
            USERS["User Management<br/>/admin/users<br/>USER_MANAGE"]
            STATS["Dashboard<br/>/admin/stats<br/>STATISTICS_READ"]
        end
    end

    LANDING --> LOGIN
    LOGIN --> PROFILE
    REGISTER --> PENDING
    PROFILE --> BUSINESS
    PROFILE --> ADMIN
```

### 1.4 Project Structure

```
src/
├── main.ts                          # Bootstrap entry point
├── index.html                       # HTML shell
├── styles.css                       # Global Tailwind styles
└── app/
    ├── app.ts                       # Root component
    ├── app.config.ts                # ApplicationConfig (providers)
    ├── app.routes.ts                # Main route definitions
    ├── core/                        # Singleton services & utilities
    │   ├── auth/                    # Authorization service & constants
    │   ├── config/                  # Menu configuration
    │   ├── guards/                  # Route guards (auth, permission)
    │   ├── interceptors/            # HTTP interceptors
    │   ├── models/                  # TypeScript interfaces
    │   └── services/                # API & domain services
    ├── features/                    # Feature modules
    │   ├── admin/                   # Admin routes & components
    │   ├── auth/                    # Authentication components
    │   ├── landing/                 # Landing page
    │   ├── orders/                  # Order management
    │   ├── products/                # Product management
    │   ├── profile/                 # User profile
    │   └── suppliers/               # Supplier management
    └── shared/                      # Reusable components & directives
        ├── directives/              # IfCanDirective
        ├── layouts/                 # AppLayout, AdminLayout
        ├── loader/                  # Loading spinner
        ├── pagination/              # Pagination component
        └── utils/                   # Menu filtering utilities
```

---

## 2. Boot & Runtime

### 2.1 Bootstrap Flow

Angular 20+ uses `bootstrapApplication()` for standalone apps — no `NgModule` required.

```mermaid
flowchart LR
    A["main.ts"] --> B["bootstrapApplication()"]
    B --> C["App Component"]
    B --> D["appConfig"]
    D --> E["provideRouter"]
    D --> F["provideHttpClient"]
    D --> G["provideAnimations"]
    D --> H["provideToastr"]
```

#### main.ts

```typescript
// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
```

**Key Points:**

- `bootstrapApplication()` replaces the old `platformBrowserDynamic().bootstrapModule()`
- First argument is the root component (`App`)
- Second argument is the `ApplicationConfig` object containing all providers

#### app.config.ts

```typescript
// src/app/app.config.ts
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideToastr } from 'ngx-toastr';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(), // Global error handling
    provideZoneChangeDetection({ eventCoalescing: true }), // Zone.js optimization
    provideRouter(routes), // Router configuration
    provideAnimations(), // Enable animations
    provideToastr({
      // Toast notifications
      timeOut: 3000,
      positionClass: 'toast-top-right',
      preventDuplicates: true,
      progressBar: true,
      closeButton: true,
      newestOnTop: true,
    }),
    provideHttpClient(
      withFetch(), // Use Fetch API
      withInterceptors([authInterceptor]), // Register HTTP interceptor
    ),
  ],
};
```

### 2.2 Initialization Sequence

```mermaid
sequenceDiagram
    participant Browser
    participant Main as main.ts
    participant Bootstrap as bootstrapApplication
    participant Config as appConfig
    participant App as App Component
    participant Auth as AuthService

    Browser->>Main: Load bundle
    Main->>Bootstrap: bootstrapApplication(App, appConfig)
    Bootstrap->>Config: Apply providers
    Config->>Config: Register Router
    Config->>Config: Register HttpClient + Interceptors
    Config->>Config: Register Toastr
    Bootstrap->>App: Instantiate App component
    App->>Auth: Inject AuthService
    Auth->>Auth: constructor() → initializeAuthState()
    Auth->>Auth: fetchCurrentUser()
    Note over Auth: Sets isAuthenticated signal<br/>based on /auth/me response
```

### 2.3 Zone.js and Change Detection

The app uses Zone.js with **event coalescing** enabled:

```typescript
provideZoneChangeDetection({ eventCoalescing: true });
```

**What is Event Coalescing?**

- Multiple DOM events in the same event loop tick are coalesced into a single change detection run
- Improves performance by reducing unnecessary CD cycles
- Example: Rapid clicks or scroll events trigger CD once instead of multiple times

---

## 3. Standalone Component Architecture

### 3.1 What are Standalone Components?

Standalone components are **self-contained** — they declare their own dependencies via the `imports` array instead of relying on NgModules.

```mermaid
flowchart TB
    subgraph OLD["NgModule-Based (Legacy)"]
        Module["AppModule"] --> Comp1["ComponentA"]
        Module --> Comp2["ComponentB"]
        Module --> Shared["SharedModule"]
    end

    subgraph NEW["Standalone (Modern)"]
        SA["ComponentA<br/>standalone: true"] --> Deps1["CommonModule<br/>RouterLink<br/>etc."]
        SB["ComponentB<br/>standalone: true"] --> Deps2["ReactiveFormsModule<br/>etc."]
    end
```

### 3.2 Anatomy of a Standalone Component

#### Example: SupplierManagementComponent

```typescript
// src/app/features/suppliers/supplier-management.component.ts
@Component({
  selector: 'app-supplier-management',
  standalone: true, // ← Marks as standalone
  imports: [
    // ← Direct dependency declaration
    CommonModule,
    PaginationComponent,
    Loader,
    SupplierFormModalComponent,
    ConfirmModalComponent,
    SupplierViewModalComponent,
    IfCanDirective,
  ],
  templateUrl: './supplier-management.component.html',
})
export class SupplierManagementComponent {
  // Component implementation...
}
```

### 3.3 Component Categories in Tricol

| Category   | Components                                  | Characteristics                       |
| ---------- | ------------------------------------------- | ------------------------------------- |
| **Page**   | SupplierManagementComponent, LoginComponent | Full page, injected services, state   |
| **Layout** | AppLayoutComponent, AdminLayoutComponent    | Router outlet, navigation, shared UI  |
| **Modal**  | SupplierFormModalComponent, ConfirmModal    | input/output signals, temporary state |
| **Shared** | PaginationComponent, Loader                 | Reusable, minimal dependencies        |

### 3.4 Benefits of Standalone

1. **Tree-shaking** — Unused components are excluded from the bundle
2. **Explicit Dependencies** — No hidden imports from NgModules
3. **Faster Compilation** — No module dependency graph resolution
4. **Easier Testing** — Component can be tested in isolation

---

## 4. Routing Deep Dive

### 4.1 Route Configuration

The app uses a **hierarchical route structure** with lazy loading for feature modules.

#### Complete Route Table

| Path                     | Component                   | Guard(s)                   | Permission(s)    |
| ------------------------ | --------------------------- | -------------------------- | ---------------- |
| `/`                      | LandingComponent            | —                          | —                |
| `/auth/login`            | LoginComponent              | —                          | —                |
| `/auth/register`         | RegisterComponent           | —                          | —                |
| `/auth/pending-approval` | PendingApprovalComponent    | —                          | —                |
| `/forbidden`             | ForbiddenComponent          | —                          | —                |
| `/profile`               | ProfileComponent            | authGuard                  | —                |
| `/suppliers`             | SupplierManagementComponent | authGuard, permissionGuard | FOURNISSEUR_READ |
| `/products`              | ProductManagementComponent  | authGuard, permissionGuard | PRODUIT_READ     |
| `/orders`                | OrderManagementComponent    | authGuard, permissionGuard | COMMANDE_READ    |
| `/admin/users`           | UserManagementComponent     | authGuard, permissionGuard | USER_MANAGE      |
| `/admin/stats`           | (redirects)                 | authGuard, permissionGuard | ADMIN_ENTRY      |
| `**`                     | NotFound                    | —                          | —                |

### 4.2 Route Definition Code

```typescript
// src/app/app.routes.ts
export const routes: Routes = [
  // Public routes
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.authRoutes),
  },
  {
    path: '',
    component: LandingComponent,
    pathMatch: 'full',
  },
  {
    path: 'forbidden',
    component: ForbiddenComponent,
  },

  // Protected routes (wrapped in AppLayoutComponent)
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'admin',
        loadChildren: () => import('./features/admin/admin.routes').then((m) => m.adminRoutes),
        canActivate: [permissionGuard(ADMIN_ENTRY_PERMISSIONS, { mode: 'any' })],
      },
      {
        path: 'profile',
        component: ProfileComponent,
      },
      {
        path: 'suppliers',
        component: SupplierManagementComponent,
        canActivate: [permissionGuard(['FOURNISSEUR_READ'])],
      },
      // ... more routes
    ],
  },
];
```

### 4.3 Lazy Loading Flow

```mermaid
sequenceDiagram
    participant User
    participant Router
    participant Loader as Dynamic Import
    participant Module as auth.routes

    User->>Router: Navigate to /auth/login
    Router->>Router: Check if routes loaded
    alt Routes not loaded
        Router->>Loader: import('./features/auth/auth.routes')
        Loader->>Module: Load bundle chunk
        Module-->>Router: Return authRoutes
        Router->>Router: Register routes
    end
    Router->>User: Render LoginComponent
```

### 4.4 Lazy-Loaded Route Files

```typescript
// src/app/features/auth/auth.routes.ts
export const authRoutes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'register',
    component: RegisterComponent,
  },
  {
    path: 'pending-approval',
    component: PendingApprovalComponent,
  },
];
```

```typescript
// src/app/features/admin/admin.routes.ts
export const adminRoutes: Routes = [
  {
    path: 'users',
    component: UserManagementComponent,
  },
  {
    path: '',
    redirectTo: 'stats',
    pathMatch: 'full',
  },
];
```

---

## 5. Signals (Core Focus)

### 5.1 What are Signals?

**Signals** are Angular's reactive primitive for state management, introduced in Angular 16 and mature in Angular 20.

```mermaid
flowchart LR
    subgraph SIGNAL["Signal<T>"]
        VALUE["Value: T"]
        DEPS["Dependents List"]
    end

    WRITE["signal.set(newValue)"] --> SIGNAL
    SIGNAL --> READ["signal() → T"]
    SIGNAL --> NOTIFY["Notify Dependents"]
    NOTIFY --> CD["Trigger Change Detection"]
```

### 5.2 Signal Primitives Used in Tricol

| Primitive    | Import          | Purpose                              | Used In                     |
| ------------ | --------------- | ------------------------------------ | --------------------------- |
| `signal()`   | `@angular/core` | Create writable state                | AuthService, Components     |
| `computed()` | `@angular/core` | Derive values from signals           | PaginationStore, Components |
| `effect()`   | `@angular/core` | Side effects on signal changes       | IfCanDirective, Components  |
| `input()`    | `@angular/core` | Component input as signal            | PaginationComponent, Modals |
| `output()`   | `@angular/core` | Component output (EventEmitter-like) | PaginationComponent, Modals |

### 5.3 signal() — Writable State

#### Basic Usage

```typescript
import { signal } from '@angular/core';

// Create a signal with initial value
const count = signal(0);

// Read the value
console.log(count()); // → 0

// Write a new value
count.set(5);
console.log(count()); // → 5

// Update based on current value
count.update((current) => current + 1);
console.log(count()); // → 6
```

#### Real Example: AuthService

```typescript
// src/app/core/services/auth-service.ts
@Injectable({ providedIn: 'root' })
export class AuthService {
  // Signals for authentication state
  isAuthenticated = signal(false);
  currentUser = signal<User | null>(null);
  private authChecked = signal(false);

  private setAuthenticated(user: User) {
    this.isAuthenticated.set(true); // ← signal.set()
    this.currentUser.set(user); // ← signal.set()
    this.authChecked.set(true); // ← signal.set()
  }

  private clearSession() {
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
    this.authChecked.set(true);
  }
}
```

#### Real Example: LoginComponent

```typescript
// src/app/features/auth/components/login.component/login.component.ts
@Component({ ... })
export class LoginComponent {
  isLoading = signal(false);
  errorMessage = signal('');

  onSubmit() {
    this.isLoading.set(true);        // ← Show loading
    this.errorMessage.set('');       // ← Clear error

    this.authService.login({ ... })
      .subscribe({
        next: () => { /* navigate */ },
        error: error => {
          this.errorMessage.set("Invalid Credentials");  // ← Set error
        }
      });
  }
}
```

### 5.4 computed() — Derived State

`computed()` creates a **read-only** signal that automatically recalculates when its dependencies change.

```mermaid
flowchart LR
    A["signal: page = 0"] --> C["computed: pageInfo"]
    B["signal: totalPages = 5"] --> C
    C --> OUTPUT["'Page 1 of 5'"]

    style C fill:#e1f5fe
```

#### Real Example: PaginationStore

```typescript
// src/app/core/services/pagination.store.ts
export class PaginationStore<T> {
  private state = signal<PaginationState<T>>({
    data: null,
    isLoading: false,
    error: null,
  });

  // Computed signals derive from the private state
  readonly items = computed(() => this.state().data?.content ?? []);
  readonly currentPage = computed(() => this.state().data?.page.number ?? 0);
  readonly pageSize = computed(() => this.state().data?.page.size ?? 10);
  readonly totalPages = computed(() => this.state().data?.page.totalPages ?? 0);
  readonly totalElements = computed(() => this.state().data?.page.totalElements ?? 0);
  readonly isLoading = computed(() => this.state().isLoading);
  readonly error = computed(() => this.state().error);

  // Complex derived state
  readonly hasNextPage = computed(() => {
    const data = this.state().data;
    return data ? data.page.number < data.page.totalPages - 1 : false;
  });

  readonly hasPreviousPage = computed(() => {
    const data = this.state().data;
    return data ? data.page.number > 0 : false;
  });

  readonly pageInfo = computed(() => {
    const data = this.state().data;
    return data ? `Page ${data.page.number + 1} of ${data.page.totalPages}` : 'No data';
  });
}
```

#### Real Example: AppLayoutComponent

```typescript
// src/app/shared/layouts/app-layout/app-layout.component.ts
@Component({ ... })
export class AppLayoutComponent {
  authorization = inject(AuthorizationService);

  // Menu items filtered by user permissions
  menu = computed(() => filterMenu(MENU_CONFIG, this.authorization));
}
```

### 5.5 effect() — Side Effects

`effect()` runs a callback whenever any signal it reads changes. It's used for side effects like DOM manipulation, logging, or triggering API calls.

```mermaid
flowchart TB
    SIGNAL["canRead signal changes"] --> EFFECT["effect() callback runs"]
    EFFECT --> SIDE["Side Effect:<br/>Load data or<br/>Update DOM"]
```

#### Real Example: SupplierManagementComponent

```typescript
// src/app/features/suppliers/supplier-management.component.ts
@Component({ ... })
export class SupplierManagementComponent {
  authorization = inject(AuthorizationService);

  canRead = computed(() => this.authorization.can('FOURNISSEUR_READ'));
  private loadedOnce = false;

  constructor() {
    effect(() => {
      // This runs whenever canRead() changes
      if (this.canRead() && !this.loadedOnce) {
        this.loadedOnce = true;
        this.loadSuppliers();  // ← Side effect: API call
      }
    });
  }
}
```

#### Real Example: IfCanDirective

```typescript
// src/app/shared/directives/if-can.directive.ts
@Directive({
  selector: '[ifCan],[ifCanAny],[ifCanAll]',
  standalone: true,
})
export class IfCanDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);

  private readonly isAllowed = computed(() => {
    // ... permission check logic
  });

  private hasView = false;

  constructor() {
    effect(() => {
      const allowed = this.isAllowed(); // ← Read computed signal

      // Side effect: DOM manipulation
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
```

### 5.6 input() — Signal-Based Inputs

Angular 20 introduces `input()` as a signal-based alternative to `@Input()`.

| Feature       | `@Input()`         | `input()`                 |
| ------------- | ------------------ | ------------------------- |
| Type          | Property decorator | Function returning Signal |
| Reading value | `this.value`       | `this.value()`            |
| Required      | Manual validation  | `input.required<T>()`     |
| Transform     | `transform` option | Same                      |
| Reactive      | With OnChanges     | Native signal integration |

#### Real Example: SupplierFormModalComponent

```typescript
// src/app/features/suppliers/supplier-form-modal/supplier-form-modal.component.ts
@Component({ ... })
export class SupplierFormModalComponent implements OnInit {
  // Signal-based inputs
  supplier = input<Supplier | null>(null);   // ← Optional with default
  mode = input<'create' | 'edit'>('create'); // ← Optional with default

  ngOnInit(): void {
    const existing = this.supplier();  // ← Read via function call
    if (existing) {
      this.form.patchValue({ ... });
    }
  }
}
```

#### Real Example: PaginationComponent

```typescript
// src/app/shared/pagination/pagination.component.ts
@Component({ ... })
export class PaginationComponent {
  // Required inputs — must be provided by parent
  currentPage = input.required<number>();
  pageSize = input.required<number>();
  totalPages = input.required<number>();
  totalElements = input.required<number>();
  hasNextPage = input.required<boolean>();
  hasPreviousPage = input.required<boolean>();

  // Computed from inputs
  pageInfo = computed(() => {
    const current = this.currentPage();
    const total = this.totalPages();
    return `Page ${current + 1} of ${total}`;
  });
}
```

### 5.7 output() — Signal-Based Outputs

`output()` replaces `@Output()` for cleaner event emission.

#### Real Example: SupplierFormModalComponent

```typescript
// src/app/features/suppliers/supplier-form-modal/supplier-form-modal.component.ts
@Component({ ... })
export class SupplierFormModalComponent {
  close = output<void>();                    // ← No initial value needed
  save = output<CreateSupplierRequest>();    // ← Typed output

  submit(): void {
    if (this.form.invalid) return;
    this.save.emit(this.form.getRawValue()); // ← Emit event
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close.emit();                     // ← Emit void event
    }
  }
}
```

#### Real Example: PaginationComponent

```typescript
// src/app/shared/pagination/pagination.component.ts
@Component({ ... })
export class PaginationComponent {
  pageChange = output<number>();

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages()) {
      this.pageChange.emit(page);  // ← Emit new page number
    }
  }

  nextPage(): void {
    if (this.hasNextPage()) {
      this.pageChange.emit(this.currentPage() + 1);
    }
  }
}
```

### 5.8 Signal State Management Pattern

Tricol uses a **custom PaginationStore class** for signal-based state management:

```mermaid
flowchart TB
    subgraph STORE["PaginationStore<T>"]
        STATE["private state = signal<PaginationState<T>>"]

        subgraph COMPUTED["Computed Signals (readonly)"]
            ITEMS["items"]
            PAGE["currentPage"]
            SIZE["pageSize"]
            TOTAL["totalPages"]
            LOADING["isLoading"]
            ERROR["error"]
            HAS_NEXT["hasNextPage"]
            HAS_PREV["hasPreviousPage"]
        end

        subgraph METHODS["Mutator Methods"]
            SET_LOAD["setLoading()"]
            SET_DATA["setData()"]
            SET_ERR["setError()"]
            UPDATE["updateItem()"]
            RESET["reset()"]
        end

        STATE --> COMPUTED
        METHODS --> STATE
    end

    SERVICE["SupplierService"] --> STORE
    COMPONENT["Component"] --> COMPUTED
```

#### PaginationStore Implementation

```typescript
// src/app/core/services/pagination.store.ts
export interface PaginatedResponse<T> {
  content: T[];
  page: {
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
  };
}

export interface PaginationState<T> {
  data: PaginatedResponse<T> | null;
  isLoading: boolean;
  error: string | null;
}

export class PaginationStore<T> {
  // Single source of truth
  private state = signal<PaginationState<T>>({
    data: null,
    isLoading: false,
    error: null,
  });

  // Public readonly computed signals
  readonly items = computed(() => this.state().data?.content ?? []);
  readonly isLoading = computed(() => this.state().isLoading);
  // ... more computed signals

  // Mutator methods
  setLoading(): void {
    this.state.update((state) => ({ ...state, isLoading: true, error: null }));
  }

  setData(data: PaginatedResponse<T>): void {
    this.state.set({ data, isLoading: false, error: null });
  }

  setError(error: string): void {
    this.state.update((state) => ({ ...state, isLoading: false, error }));
  }

  updateItem(predicate: (item: T) => boolean, updater: (item: T) => T): void {
    this.state.update((state) => {
      if (!state.data) return state;
      return {
        ...state,
        data: {
          ...state.data,
          content: state.data.content.map((item) => (predicate(item) ? updater(item) : item)),
        },
      };
    });
  }

  reset(): void {
    this.state.set({ data: null, isLoading: false, error: null });
  }
}
```

#### Service Using PaginationStore

```typescript
// src/app/core/services/supplier.service.ts
@Injectable({ providedIn: 'root' })
export class SupplierService {
  private readonly api = inject(ApiService);
  private readonly pagination = new PaginationStore<Supplier>();

  // Expose readonly signals
  readonly suppliers = this.pagination.items;
  readonly currentPage = this.pagination.currentPage;
  readonly pageSize = this.pagination.pageSize;
  readonly isLoading = this.pagination.isLoading;
  // ... more signals

  loadSuppliers(page = 0, size = 5): Observable<PaginatedResponse<Supplier>> {
    this.pagination.setLoading();

    return this.api.get<PaginatedResponse<Supplier>>('fournisseurs', params).pipe(
      tap((response) => this.pagination.setData(response)),
      catchError((error) => {
        this.pagination.setError('Failed to load suppliers.');
        return throwError(() => error);
      }),
    );
  }
}
```

### 5.9 Signal vs Observable Comparison

| Aspect            | Signal                   | Observable (RxJS)                 |
| ----------------- | ------------------------ | --------------------------------- |
| **Value Access**  | Synchronous: `signal()`  | Async: `.subscribe()`             |
| **Current Value** | Always available         | Need `BehaviorSubject` or similar |
| **Memory**        | Auto-cleanup via GC      | Manual unsubscribe                |
| **Operators**     | `computed()`, `effect()` | Full RxJS operator suite          |
| **Use Case**      | UI state, derived values | Async operations, streams         |

### 5.10 When to Use Each

```mermaid
flowchart TD
    START["Need Reactive State?"] --> Q1{"Is it async?<br/>(HTTP, WebSocket)"}
    Q1 -->|Yes| RXJS["Use RxJS Observable"]
    Q1 -->|No| Q2{"Need operators?<br/>(debounce, merge, etc.)"}
    Q2 -->|Yes| RXJS
    Q2 -->|No| Q3{"Derived from other values?"}
    Q3 -->|Yes| COMPUTED["Use computed()"]
    Q3 -->|No| Q4{"Side effect on change?"}
    Q4 -->|Yes| EFFECT["Use effect()"]
    Q4 -->|No| SIGNAL["Use signal()"]
```

---

## 6. RxJS Patterns

### 6.1 RxJS in Tricol

While the app uses signals for UI state, **RxJS remains essential for**:

- HTTP requests (HttpClient returns Observables)
- Complex async workflows
- Token refresh logic
- Stream composition

### 6.2 Common Operators Used

| Operator           | Purpose                                      | Example Location             |
| ------------------ | -------------------------------------------- | ---------------------------- |
| `tap()`            | Side effects without changing stream         | AuthService, SupplierService |
| `catchError()`     | Error handling                               | All services                 |
| `map()`            | Transform emitted values                     | authGuard                    |
| `switchMap()`      | Cancel previous and switch to new Observable | authInterceptor              |
| `from()`           | Convert Promise to Observable                | authInterceptor              |
| `of()`             | Create Observable from value                 | AuthService                  |
| `throwError()`     | Create error Observable                      | Services                     |
| `finalize()`       | Run cleanup after complete/error             | AuthService.logout()         |
| `firstValueFrom()` | Convert Observable to Promise                | authInterceptor              |

### 6.3 RxJS → Signal Bridge Pattern

Tricol uses **manual bridging** via `tap()` to update signals from Observable streams:

```mermaid
flowchart LR
    HTTP["HTTP Observable"] --> TAP["tap(data => signal.set(data))"]
    TAP --> SIGNAL["Signal Updated"]
    TAP --> SUBSCRIBER["subscriber.next()"]
```

#### Example: AuthService.login()

```typescript
// src/app/core/services/auth-service.ts
login(request: LoginRequest) {
  return this.api
    .post<LoginResponse>("auth/login", request)
    .pipe(
      tap(user => {
        // Bridge: RxJS → Signal
        this.setAuthenticated(user);  // Updates signals internally
      }),
      catchError(error => {
        this.setUnauthenticated();
        throw error;
      })
    );
}
```

#### Example: SupplierService.loadSuppliers()

```typescript
// src/app/core/services/supplier.service.ts
loadSuppliers(page = 0, size = 5): Observable<PaginatedResponse<Supplier>> {
  this.pagination.setLoading();  // Update signal before HTTP

  return this.api.get<PaginatedResponse<Supplier>>('fournisseurs', params).pipe(
    tap(response => this.pagination.setData(response)),  // Update signal on success
    catchError(error => {
      this.pagination.setError('Failed to load suppliers.');  // Update signal on error
      return throwError(() => error);
    })
  );
}
```

### 6.4 Why Not toSignal()/toObservable()?

Angular provides `toSignal()` and `toObservable()` interop utilities, but **Tricol doesn't use them**. Reasons:

1. **Explicit Control** — Manual bridging gives precise control over when signals update
2. **Error Handling** — Can handle errors before updating signals
3. **Side Effects** — Can perform additional operations in the same tap()
4. **No Extra Dependencies** — Avoids `@angular/core/rxjs-interop`

---

## 7. Dependency Injection & Providers

### 7.1 Provider Registration

In standalone apps, providers are registered via:

1. **ApplicationConfig** (app-wide singletons)
2. **Component metadata** (component-scoped)
3. **@Injectable decorator** (recommended)

#### ApplicationConfig Providers

```typescript
// src/app/app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideAnimations(),
    provideToastr({ ... })
  ]
};
```

#### Service-Level Provider (Tree-Shakable)

```typescript
// src/app/core/services/auth-service.ts
@Injectable({
  providedIn: 'root', // ← Registered at root injector, singleton
})
export class AuthService {}
```

### 7.2 inject() Function

Modern Angular uses the `inject()` function instead of constructor injection:

```typescript
// Old way (still works)
constructor(private authService: AuthService) { }

// New way (recommended)
private readonly authService = inject(AuthService);
```

#### Benefits of inject()

- Works in constructor and field initializers
- Required for functional guards/interceptors
- Cleaner code, no constructor boilerplate

#### Real Example: SupplierManagementComponent

```typescript
// src/app/features/suppliers/supplier-management.component.ts
@Component({ ... })
export class SupplierManagementComponent {
  // Direct field initialization with inject()
  supplierService = inject(SupplierService);
  toastService = inject(ToastService);
  authorization = inject(AuthorizationService);
}
```

### 7.3 Injection Hierarchy

```mermaid
flowchart TB
    ROOT["Root Injector<br/>(ApplicationConfig)"] --> A["AuthService<br/>ApiService<br/>etc."]
    ROOT --> LAZY["Lazy Module Injector"]
    LAZY --> B["Module-specific services"]
    ROOT --> COMP["Component Injector"]
    COMP --> C["Component-scoped services"]
```

---

## 8. HTTP & API Layer

### 8.1 Architecture Overview

```mermaid
flowchart LR
    COMP["Component"] --> SERVICE["Domain Service<br/>(SupplierService)"]
    SERVICE --> API["ApiService"]
    API --> HTTP["HttpClient"]
    HTTP --> INT["authInterceptor"]
    INT --> BACKEND["Backend API<br/>localhost:8081"]
```

### 8.2 ApiService — Centralized HTTP Wrapper

```typescript
// src/app/core/services/api.service.ts
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8081/api/v1';

  get<T>(path: string, params?: HttpParams) {
    return this.http.get<T>(`${this.baseUrl}/${path}`, { params });
  }

  post<T>(path: string, body: unknown) {
    return this.http.post<T>(`${this.baseUrl}/${path}`, body);
  }

  put<T>(endpoint: string, body: unknown) {
    return this.http.put<T>(`${this.baseUrl}/${endpoint}`, body);
  }

  delete<T>(endpoint: string) {
    return this.http.delete<T>(`${this.baseUrl}/${endpoint}`);
  }
}
```

### 8.3 HTTP Interceptor

The `authInterceptor` handles:

1. Adding `withCredentials: true` for cookie-based auth
2. Automatic token refresh on 401 errors
3. Redirect to login on refresh failure

```typescript
// src/app/core/interceptors/auth.interceptor.ts
const AUTH_ENDPOINTS = ['auth/login', 'auth/register', 'auth/logout'];
const REFRESH_ENDPOINT = 'auth/refresh';
const BASE_URL = 'http://localhost:8081/api/v1';

let refreshPromise: Promise<void> | null = null;

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const backend = inject(HttpBackend);
  const rawHttp = new HttpClient(backend); // Bypass interceptors

  const req = request.clone({ withCredentials: true });

  const isAuthEndpoint = AUTH_ENDPOINTS.some((ep) => req.url.includes(ep));
  const isRefreshEndpoint = req.url.includes(REFRESH_ENDPOINT);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Don't intercept auth endpoints or non-401 errors
      if (error.status !== 401 || isAuthEndpoint || isRefreshEndpoint) {
        return throwError(() => error);
      }

      // Attempt token refresh
      return from(refreshSession(rawHttp)).pipe(
        switchMap(() => next(req)), // Retry original request
        catchError((refreshError) => {
          if (refreshError?.status === 401) {
            router.navigate(['/auth/login']);
          }
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};

// Singleton refresh to prevent multiple simultaneous refreshes
function refreshSession(http: HttpClient): Promise<void> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = firstValueFrom(
    http.post<void>(`${BASE_URL}/${REFRESH_ENDPOINT}`, {}, { withCredentials: true }),
  ).finally(() => {
    refreshPromise = null;
  }) as Promise<void>;

  return refreshPromise;
}
```

### 8.4 Interceptor Flow Diagram

```mermaid
sequenceDiagram
    participant C as Component
    participant S as Service
    participant I as authInterceptor
    participant B as Backend

    C->>S: loadSuppliers()
    S->>I: GET /fournisseurs
    I->>I: Clone with credentials
    I->>B: HTTP Request

    alt Success
        B-->>I: 200 OK + Data
        I-->>S: Response
        S-->>C: Observable<Data>
    else 401 Unauthorized
        B-->>I: 401
        I->>B: POST /auth/refresh
        alt Refresh Success
            B-->>I: 200 OK
            I->>B: Retry original request
            B-->>I: 200 OK + Data
            I-->>S: Response
        else Refresh Failed
            B-->>I: 401
            I->>I: router.navigate(['/auth/login'])
        end
    end
```

---

## 9. Templates & Rendering

### 9.1 Modern Control Flow Syntax

Angular 17+ introduced new control flow syntax that Tricol uses throughout:

| Old Syntax    | New Syntax         |
| ------------- | ------------------ |
| `*ngIf`       | `@if`              |
| `*ngFor`      | `@for`             |
| `*ngSwitch`   | `@switch`          |
| `ng-template` | `@empty`, `@defer` |

### 9.2 @if / @else

```html
<!-- Template -->
@if (isLoading()) {
<app-loader />
} @else if (error()) {
<div class="error">{{ error() }}</div>
} @else {
<div class="content">{{ data() }}</div>
}
```

### 9.3 @for with Track

```html
<!-- Template: Supplier list -->
@for (supplier of supplierService.suppliers(); track supplier.id) {
<tr>
  <td>{{ supplier.raisonSociale }}</td>
  <td>{{ supplier.email }}</td>
  <td>
    <button (click)="openEditModal(supplier)">Edit</button>
    <button (click)="requestDelete(supplier)">Delete</button>
  </td>
</tr>
} @empty {
<tr>
  <td colspan="3">No suppliers found</td>
</tr>
}
```

### 9.4 Structural Directives

#### IfCanDirective — Permission-Based Rendering

```html
<!-- Show button only if user has FOURNISSEUR_CREATE permission -->
<button *ifCan="'FOURNISSEUR_CREATE'" (click)="openCreateModal()">Add Supplier</button>

<!-- Show if user has ANY of the permissions -->
<div *ifCanAny="['FOURNISSEUR_READ', 'PRODUIT_READ']">Business section</div>

<!-- Show if user has ALL permissions -->
<div *ifCanAll="['ADMIN', 'USER_MANAGE']">Admin section</div>
```

### 9.5 Event Binding

```html
<!-- Direct method call -->
<button (click)="loadSuppliers()">Refresh</button>

<!-- With event object -->
<select (change)="changePageSize($event)">
  @for (size of pageSizeOptions; track size) {
  <option [value]="size">{{ size }}</option>
  }
</select>

<!-- Prevent default -->
<form (submit)="onSubmit(); $event.preventDefault()"></form>
```

---

## 10. Reactive Forms

### 10.1 Form Structure

Tricol uses **Reactive Forms** with `FormGroup` and `FormControl`:

```typescript
// src/app/features/suppliers/supplier-form-modal/supplier-form-modal.component.ts
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [CommonModule, ReactiveFormsModule], // ← Import required
  // ...
})
export class SupplierFormModalComponent {
  form = new FormGroup({
    raisonSociale: new FormControl('', Validators.required),
    adresse: new FormControl('', Validators.required),
    ville: new FormControl('', Validators.required),
    personneContact: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    telephone: new FormControl('', Validators.required),
    ice: new FormControl('', [Validators.required, Validators.pattern(/^\d{15}$/)]),
  });
}
```

### 10.2 Form Operations

```typescript
// Patch values (partial update)
this.form.patchValue({
  raisonSociale: existing.raisonSociale,
  email: existing.email,
});

// Get all values
const data = this.form.getRawValue();

// Validation
if (this.form.invalid) {
  this.form.markAllAsTouched();
  return;
}

// Reset
this.form.reset();
```

### 10.3 Template Binding

```html
<form [formGroup]="form" (ngSubmit)="submit()">
  <div>
    <label for="email">Email</label>
    <input
      id="email"
      type="email"
      formControlName="email"
      [class.error]="form.get('email')?.invalid && form.get('email')?.touched"
    />
    @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
    <span class="error-text">Email is required</span>
    } @if (form.get('email')?.hasError('email')) {
    <span class="error-text">Invalid email format</span>
    }
  </div>

  <button type="submit" [disabled]="form.invalid">Save</button>
</form>
```

---

## 11. Cross-Cutting Concerns

### 11.1 Authentication Flow

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated

    Unauthenticated --> Authenticating: Login Submit
    Authenticating --> Authenticated: Success
    Authenticating --> Unauthenticated: Invalid Credentials

    Authenticated --> Unauthenticated: Logout
    Authenticated --> Authenticated: Session Refresh
    Authenticated --> Unauthenticated: Refresh Failed

    note right of Authenticated
        - currentUser signal set
        - isAuthenticated = true
        - Routes accessible
    end note
```

### 11.2 Authorization Service

```typescript
// src/app/core/auth/authorization.service.ts
@Injectable({ providedIn: 'root' })
export class AuthorizationService {
  private readonly authService = inject(AuthService);

  permissions(): Set<string> {
    const user = this.authService.currentUser();
    return normalizePermissions(user?.permissions ?? user?.authorities);
  }

  can(permission: string): boolean {
    return this.permissions().has(permission);
  }

  canAll(perms: string[]): boolean {
    if (!perms || perms.length === 0) return true;
    const current = this.permissions();
    return perms.every((perm) => current.has(perm));
  }

  canAny(perms: string[]): boolean {
    if (!perms || perms.length === 0) return true;
    const current = this.permissions();
    return perms.some((perm) => current.has(perm));
  }
}
```

### 11.3 Route Guards

#### authGuard — Authentication Check

```typescript
// src/app/core/guards/auth.guard.ts
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService
    .ensureAuthenticated()
    .pipe(map((isAuthed) => (isAuthed ? true : router.createUrlTree(['/auth/login']))));
};
```

#### permissionGuard — Permission Check

```typescript
// src/app/core/guards/permission.guard.ts
export const permissionGuard = (
  required: string[],
  options: { mode?: 'all' | 'any'; redirectTo?: string } = {},
): CanActivateFn => {
  const mode = options.mode ?? 'all';
  const redirectTo = options.redirectTo ?? '/forbidden';

  return () => {
    const authService = inject(AuthService);
    const authorization = inject(AuthorizationService);
    const router = inject(Router);

    return authService.ensureAuthenticated().pipe(
      map((isAuthed) => {
        if (!isAuthed) return router.createUrlTree(['/auth/login']);

        const allowed =
          mode === 'all' ? authorization.canAll(required) : authorization.canAny(required);

        return allowed ? true : router.createUrlTree([redirectTo]);
      }),
    );
  };
};
```

### 11.4 Permission Constants

```typescript
// src/app/core/auth/permission.constants.ts
export const ADMIN_ENTRY_PERMISSIONS: string[] = ['USER_MANAGE'];

// src/app/core/models/index.model.ts
export const ALL_PERMISSIONS: Permission[] = [
  { id: 1, name: 'FOURNISSEUR_CREATE', resource: 'FOURNISSEUR', action: 'WRITE' },
  { id: 2, name: 'FOURNISSEUR_READ', resource: 'FOURNISSEUR', action: 'READ' },
  { id: 3, name: 'PRODUIT_CREATE', resource: 'PRODUIT', action: 'WRITE' },
  { id: 4, name: 'PRODUIT_READ', resource: 'PRODUIT', action: 'READ' },
  { id: 6, name: 'COMMANDE_CREATE', resource: 'COMMANDE', action: 'WRITE' },
  { id: 7, name: 'COMMANDE_VALIDATE', resource: 'COMMANDE', action: 'VALIDATE' },
  { id: 10, name: 'COMMANDE_READ', resource: 'COMMANDE', action: 'READ' },
  { id: 11, name: 'STOCK_READ', resource: 'STOCK', action: 'READ' },
  // ... more permissions
];
```

---

## 12. Testing

### 12.1 Test Setup

Tricol uses **Jasmine** with **Karma** test runner:

```json
// angular.json (excerpt)
{
  "test": {
    "builder": "@angular/build:karma",
    "options": {
      "main": "src/test.ts",
      "polyfills": ["zone.js", "zone.js/testing"],
      "tsConfig": "tsconfig.spec.json",
      "karmaConfig": "karma.conf.js"
    }
  }
}
```

### 12.2 Testing Standalone Components

```typescript
// src/app/app.spec.ts
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App], // ← Import standalone component directly
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Hello, tricol-front');
  });
});
```

### 12.3 Testing Components with Signals

```typescript
describe('ComponentWithSignals', () => {
  it('should update signal value', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;

    expect(component.isLoading()).toBeFalse();

    component.isLoading.set(true);

    expect(component.isLoading()).toBeTrue();
  });

  it('should react to computed changes', () => {
    const fixture = TestBed.createComponent(SupplierManagementComponent);
    const component = fixture.componentInstance;

    // Computed signals auto-update when dependencies change
    expect(component.canRead()).toBeDefined();
  });
});
```

### 12.4 Run Tests

```bash
# Run all tests
npm test

# Run with coverage
ng test --code-coverage

# Run specific test file
ng test --include src/app/app.spec.ts
```

---

## 13. Build & Tooling

### 13.1 Angular Configuration

```json
// angular.json (key sections)
{
  "projects": {
    "tricol-front": {
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "outputPath": "dist/tricol-front",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": ["zone.js"],
            "tsConfig": "tsconfig.app.json",
            "styles": ["src/styles.css"]
          },
          "configurations": {
            "production": {
              "budgets": [
                { "type": "initial", "maximumWarning": "500kB", "maximumError": "1MB" },
                { "type": "anyComponentStyle", "maximumWarning": "4kB", "maximumError": "8kB" }
              ],
              "outputHashing": "all"
            }
          }
        }
      }
    }
  }
}
```

### 13.2 TypeScript Configuration

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true,
    "target": "ES2022",
    "module": "ES2022",
    "experimentalDecorators": true
  },
  "angularCompilerOptions": {
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}
```

### 13.3 NPM Scripts

```json
// package.json
{
  "scripts": {
    "ng": "ng",
    "start": "ng serve",
    "build": "ng build",
    "watch": "ng build --watch --configuration development",
    "test": "ng test"
  }
}
```

### 13.4 Build Commands

```bash
# Development server (hot reload)
npm start
# → http://localhost:4200

# Production build
npm run build

# Watch mode (rebuild on changes)
npm run watch

# Run tests
npm test
```

---

## 14. Performance Review

### 14.1 Current Optimizations

| Optimization           | Implementation                                   |
| ---------------------- | ------------------------------------------------ |
| **Lazy Loading**       | Feature routes loaded on demand                  |
| **Event Coalescing**   | Zone.js `eventCoalescing: true`                  |
| **Fetch API**          | `withFetch()` for HTTP client                    |
| **Tree-Shaking**       | Standalone components enable better tree-shaking |
| **Signal-Based State** | Fine-grained reactivity, less CD cycles          |
| **Track in @for**      | Efficient DOM diffing                            |

### 14.2 Bundle Size Budget

```
Initial bundle: < 500kB (warning) / < 1MB (error)
Component styles: < 4kB (warning) / < 8kB (error)
```

### 14.3 Recommended Improvements

1. **OnPush Change Detection** — Add to all components:

   ```typescript
   @Component({
     changeDetection: ChangeDetectionStrategy.OnPush,
     // ...
   })
   ```

2. **Defer Loading** — For heavy components:

   ```html
   @defer (on viewport) {
   <heavy-component />
   } @placeholder {
   <loading-skeleton />
   }
   ```

3. **Image Optimization** — Use `NgOptimizedImage`:
   ```html
   <img ngSrc="logo.png" width="100" height="50" priority />
   ```

---

## 15. Debugging Playbook

### 15.1 Common Issues & Solutions

| Issue                                         | Cause                                   | Solution                                         |
| --------------------------------------------- | --------------------------------------- | ------------------------------------------------ |
| Signal not updating UI                        | Reading signal outside reactive context | Ensure reading inside template or computed       |
| `NullInjectorError`                           | Missing provider                        | Add to `providers` in config or @Injectable      |
| Route guard infinite loop                     | Guard redirects to protected route      | Check redirect target doesn't need same guard    |
| HTTP 401 loop                                 | Refresh endpoint returning 401          | Verify refresh endpoint in interceptor exclusion |
| Form control not found                        | Missing `formControlName`               | Ensure control exists in FormGroup               |
| `ExpressionChangedAfterItHasBeenCheckedError` | Signal update during CD                 | Move update to effect() or constructor           |

### 15.2 Debugging Signals

```typescript
// Debug signal value changes
effect(() => {
  console.log('isAuthenticated changed:', this.authService.isAuthenticated());
});

// Check computed dependencies
const myComputed = computed(() => {
  console.log('Recomputing...');
  return this.signalA() + this.signalB();
});
```

### 15.3 Angular DevTools

1. Install [Angular DevTools](https://chrome.google.com/webstore/detail/angular-devtools/ienfalfjdbdpebioblfackkekamfmbnh)
2. Open Chrome DevTools → Angular tab
3. Inspect component tree, state, and change detection

### 15.4 Network Debugging

```typescript
// Add to interceptor for request logging
return next(req).pipe(
  tap({
    next: (event) => console.log('Response:', event),
    error: (error) => console.error('HTTP Error:', error),
  }),
);
```

---

## 16. Glossary

| Term                       | Definition                                                     |
| -------------------------- | -------------------------------------------------------------- |
| **Standalone Component**   | Component that declares its own dependencies without NgModule  |
| **Signal**                 | Reactive primitive that holds a value and notifies on change   |
| **Computed Signal**        | Read-only signal derived from other signals                    |
| **Effect**                 | Side effect that runs when dependent signals change            |
| **input()**                | Signal-based component input (replaces @Input)                 |
| **output()**               | Signal-based component output (replaces @Output)               |
| **Functional Guard**       | Route guard defined as a function using `inject()`             |
| **Functional Interceptor** | HTTP interceptor defined as a function                         |
| **ApplicationConfig**      | Configuration object for `bootstrapApplication()`              |
| **Lazy Loading**           | Loading route modules on demand via `loadChildren`             |
| **Tree-Shaking**           | Removing unused code from the bundle                           |
| **Change Detection**       | Angular's process of updating the DOM when state changes       |
| **Zone.js**                | Library that patches async APIs to trigger change detection    |
| **Event Coalescing**       | Combining multiple events into a single change detection cycle |
| **RBAC**                   | Role-Based Access Control — permissions tied to roles          |
| **CRUD**                   | Create, Read, Update, Delete operations                        |
| **DTO**                    | Data Transfer Object — interface for API payloads              |

---

## 17. 14-Day Learning Plan

### Week 1: Foundations

| Day | Topic                     | Activities                                               |
| --- | ------------------------- | -------------------------------------------------------- |
| 1   | **Project Setup**         | Clone repo, run `npm install`, start dev server          |
| 2   | **Bootstrap Flow**        | Study `main.ts`, `app.config.ts`, trace initialization   |
| 3   | **Standalone Components** | Create a simple standalone component, understand imports |
| 4   | **Routing**               | Trace route definitions, add a new route, test guards    |
| 5   | **Signals Basics**        | Practice `signal()`, `computed()` in isolation           |
| 6   | **Signals Advanced**      | Study `effect()`, `input()`, `output()` patterns         |
| 7   | **Review**                | Build a mini feature using signals                       |

### Week 2: Integration

| Day | Topic               | Activities                                      |
| --- | ------------------- | ----------------------------------------------- |
| 8   | **RxJS Essentials** | Study operators in services, trace HTTP flows   |
| 9   | **HTTP Layer**      | Add a new API endpoint, understand interceptor  |
| 10  | **Forms**           | Create a form with validation, study FormGroup  |
| 11  | **Authentication**  | Trace login flow, understand guards             |
| 12  | **Permissions**     | Study IfCanDirective, add permission to a route |
| 13  | **Testing**         | Write tests for a component with signals        |
| 14  | **Capstone**        | Implement a new feature end-to-end              |

### Study Resources

- [Angular Signals Guide](https://angular.dev/guide/signals)
- [Angular Standalone Components](https://angular.dev/guide/components/importing)
- [RxJS Documentation](https://rxjs.dev/)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

## 📌 Quick Reference Card

```
┌─────────────────────────────────────────────────────────────────────┐
│                    ANGULAR SIGNALS CHEAT SHEET                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  SIGNAL (Writable)                                                  │
│  ─────────────────                                                  │
│  const count = signal(0);         // Create                         │
│  count()                          // Read                           │
│  count.set(5)                     // Write                          │
│  count.update(n => n + 1)         // Update from current            │
│                                                                      │
│  COMPUTED (Read-only derived)                                       │
│  ───────────────────────────                                        │
│  const double = computed(() => count() * 2);                        │
│  double()                         // Read (auto-updates)            │
│                                                                      │
│  EFFECT (Side effects)                                              │
│  ────────────────────                                               │
│  effect(() => {                                                     │
│    console.log('Count is:', count());                               │
│  });                              // Runs when count changes        │
│                                                                      │
│  INPUT (Component input as signal)                                  │
│  ─────────────────────────────────                                  │
│  name = input<string>();          // Optional                       │
│  name = input.required<string>(); // Required                       │
│  name = input('default');         // With default                   │
│                                                                      │
│  OUTPUT (Component output)                                          │
│  ─────────────────────────                                          │
│  clicked = output<void>();                                          │
│  clicked.emit()                   // Emit event                     │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

> **Document Version:** 1.0  
> **Last Updated:** Based on codebase as of current state  
> **Angular Version:** 20.3+  
> **Author:** Generated from actual source code analysis
