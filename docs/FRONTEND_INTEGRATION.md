# Tricol Backend - Authentication API Documentation for Frontend Integration

## Overview

The Tricol Backend uses **cookie-based JWT authentication** with automatic token rotation. All authentication tokens are stored in **HttpOnly cookies** and managed automatically by the browser.

**Base URL**: `http://localhost:8081`  
**API Prefix**: `/api/v1`

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [Authentication Endpoints](#authentication-endpoints)
3. [Cookie Management](#cookie-management)
4. [Error Handling](#error-handling)
5. [Frontend Implementation Guide](#frontend-implementation-guide)
6. [Security Considerations](#security-considerations)
7. [Testing Guide](#testing-guide)

---

## Quick Start

### Key Concepts

- **Access Token**: Short-lived JWT (15 minutes) stored in `JWT_TOKEN` cookie
- **Refresh Token**: Long-lived token (7 days) stored in `JWT_REFRESH_TOKEN` cookie
- **HttpOnly Cookies**: Tokens are NOT accessible via JavaScript (security feature)
- **Automatic Rotation**: Refresh tokens are rotated on each refresh request
- **Credentials Required**: All requests must include `credentials: 'include'` or `withCredentials: true`

### Authentication Flow

```
1. User logs in → Receives cookies automatically
2. Make API calls → Cookies sent automatically
3. Access token expires → Call refresh endpoint
4. Continue making API calls with new tokens
5. User logs out → Cookies cleared
```

---

## Authentication Endpoints

### 1. Register New User

**Endpoint**: `POST /api/v1/auth/register`

**Request Body**:
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response** (201 Created):
```json
{
  "status": "SUCCESS",
  "message": "Your account has been created successfully, waiting for admin approval",
  "code": "USER_REGISTERED_PENDING_ROLE",
  "data": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "roleName": null,
    "enabled": true
  }
}
```

**Notes**:
- First user automatically gets ADMIN role
- Subsequent users need role assignment by admin
- No cookies set on registration (must login after)

---

### 2. Login

**Endpoint**: `POST /api/v1/auth/login`

**Request Body**:
```json
{
  "username": "admin",
  "password": "Admin@123"
}
```

**Response** (200 OK):
```json
{
  "id": 1,
  "username": "admin",
  "email": "admin@tricol.com",
  "roleName": "ADMIN",
  "enabled": true
}
```

**Cookies Set** (automatic):
- `JWT_TOKEN`: Access token (15 min expiry)
- `JWT_REFRESH_TOKEN`: Refresh token (7 days expiry)

**Error Responses**:
- `401 Unauthorized`: Invalid credentials
- `403 Forbidden`: User has no role assigned

---

### 3. Refresh Token

**Endpoint**: `POST /api/v1/auth/refresh-token`

**Request**: No body required (uses `JWT_REFRESH_TOKEN` cookie)

**Response** (200 OK):
```json
{}
```

**Cookies Updated** (automatic):
- New `JWT_TOKEN` (15 min expiry)
- New `JWT_REFRESH_TOKEN` (7 days expiry)
- Old refresh token is revoked

**Error Responses**:
- `404 Not Found`: Refresh token not found or expired
- `400 Bad Request`: Token has been revoked (possible theft detected)

**Important**: 
- Old refresh token becomes invalid after use
- If old token is reused, ALL tokens in the family are revoked (security feature)

---

### 4. Logout

**Endpoint**: `POST /api/v1/auth/logout`

**Request**: No body required (uses `JWT_REFRESH_TOKEN` cookie)

**Response** (204 No Content): Empty response

**Cookies Cleared** (automatic):
- `JWT_TOKEN` removed
- `JWT_REFRESH_TOKEN` removed and revoked in database

---

### 5. Get User Profile

**Endpoint**: `GET /api/v1/user/profile`

**Authentication**: Required (uses `JWT_TOKEN` cookie)

**Response** (200 OK):
```json
{
  "id": 1,
  "username": "admin",
  "email": "admin@tricol.com",
  "roleName": "ADMIN",
  "enabled": true,
  "authorities": [
    {
      "id": 1,
      "name": "USER_MANAGE",
      "description": "Manage users",
      "resource": "USER",
      "action": "MANAGE"
    },
    {
      "id": 2,
      "name": "PRODUIT_CREATE",
      "description": "Create products",
      "resource": "PRODUIT",
      "action": "CREATE"
    }
  ]
}
```

**Error Responses**:
- `401 Unauthorized`: No token or invalid token

---

## Cookie Management

### Cookie Attributes

| Cookie Name | Purpose | Expiry | HttpOnly | Secure | SameSite |
|-------------|---------|--------|----------|--------|----------|
| `JWT_TOKEN` | Access token | 15 minutes | ✅ Yes | ✅ Yes* | None |
| `JWT_REFRESH_TOKEN` | Refresh token | 7 days | ✅ Yes | ✅ Yes* | None |

*Secure flag enabled in production (HTTPS required)

### Important Notes

1. **HttpOnly**: Cookies are NOT accessible via `document.cookie` (prevents XSS)
2. **Automatic Handling**: Browser sends cookies automatically with each request
3. **SameSite=None**: Allows cross-origin requests (required for localhost:4200 → localhost:8081)
4. **Credentials Required**: Must enable credentials in HTTP client

---

## Error Handling

### Standard Error Response Format

```json
{
  "status": 401,
  "error": "Unauthorized",
  "message": "Full authentication is required to access this resource",
  "path": "/api/v1/user/profile",
  "timestamp": "2024-01-15T10:30:00"
}
```

### Common HTTP Status Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Continue |
| 201 | Created | Resource created successfully |
| 204 | No Content | Success with no response body |
| 400 | Bad Request | Check request format |
| 401 | Unauthorized | Token expired/invalid - try refresh |
| 403 | Forbidden | User lacks permissions |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Contact backend team |

### Error Handling Strategy

```typescript
if (response.status === 401) {
  // Try to refresh token
  const refreshed = await refreshToken();
  if (refreshed) {
    // Retry original request
    return retryRequest();
  } else {
    // Redirect to login
    redirectToLogin();
  }
}
```

---

## Frontend Implementation Guide

### Angular (HttpClient)

#### 1. Configure HttpClient

```typescript
// app.config.ts or app.module.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([authInterceptor])
    )
  ]
};
```

#### 2. Auth Service

```typescript
// auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

interface LoginRequest {
  username: string;
  password: string;
}

interface UserProfile {
  id: number;
  username: string;
  email: string;
  roleName: string;
  enabled: boolean;
  authorities: Authority[];
}

interface Authority {
  id: number;
  name: string;
  description: string;
  resource: string;
  action: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API_URL = 'http://localhost:8081/api/v1';
  private currentUserSubject = new BehaviorSubject<UserProfile | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadUserProfile();
  }

  login(credentials: LoginRequest): Observable<UserProfile> {
    return this.http.post<UserProfile>(
      `${this.API_URL}/auth/login`,
      credentials,
      { withCredentials: true } // CRITICAL: Include cookies
    ).pipe(
      tap(user => this.currentUserSubject.next(user))
    );
  }

  register(data: any): Observable<any> {
    return this.http.post(
      `${this.API_URL}/auth/register`,
      data,
      { withCredentials: true }
    );
  }

  refreshToken(): Observable<any> {
    return this.http.post(
      `${this.API_URL}/auth/refresh-token`,
      {},
      { withCredentials: true } // Sends JWT_REFRESH_TOKEN cookie
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(
      `${this.API_URL}/auth/logout`,
      {},
      { withCredentials: true }
    ).pipe(
      tap(() => this.currentUserSubject.next(null))
    );
  }

  getUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(
      `${this.API_URL}/user/profile`,
      { withCredentials: true }
    ).pipe(
      tap(user => this.currentUserSubject.next(user))
    );
  }

  private loadUserProfile(): void {
    this.getUserProfile().subscribe({
      next: () => {},
      error: () => this.currentUserSubject.next(null)
    });
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  hasAuthority(authority: string): boolean {
    const user = this.currentUserSubject.value;
    return user?.authorities.some(a => a.name === authority) ?? false;
  }
}
```

#### 3. HTTP Interceptor (Auto-Refresh)

```typescript
// auth.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Always include credentials for API requests
  const apiReq = req.clone({
    withCredentials: true
  });

  return next(apiReq).pipe(
    catchError(error => {
      // If 401 and not already on auth endpoints, try refresh
      if (error.status === 401 && !req.url.includes('/auth/')) {
        return authService.refreshToken().pipe(
          switchMap(() => next(apiReq)), // Retry original request
          catchError(refreshError => {
            // Refresh failed, redirect to login
            router.navigate(['/login']);
            return throwError(() => refreshError);
          })
        );
      }
      return throwError(() => error);
    })
  );
};
```

#### 4. Auth Guard

```typescript
// auth.guard.ts
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};
```

#### 5. Login Component

```typescript
// login.component.ts
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  template: `
    <form (ngSubmit)="onSubmit()">
      <input [(ngModel)]="username" name="username" placeholder="Username" required>
      <input [(ngModel)]="password" name="password" type="password" placeholder="Password" required>
      <button type="submit">Login</button>
      <div *ngIf="error" class="error">{{ error }}</div>
    </form>
  `
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.authService.login({ username: this.username, password: this.password })
      .subscribe({
        next: () => this.router.navigate(['/dashboard']),
        error: (err) => this.error = err.error?.message || 'Login failed'
      });
  }
}
```

---

### React (Axios)

#### 1. Axios Configuration

```typescript
// api/axios.ts
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8081/api/v1',
  withCredentials: true, // CRITICAL: Include cookies
  headers: {
    'Content-Type': 'application/json'
  }
});

// Auto-refresh interceptor
api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await api.post('/auth/refresh-token');
        return api(originalRequest); // Retry original request
      } catch (refreshError) {
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
```

#### 2. Auth Context

```typescript
// context/AuthContext.tsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  roleName: string;
  authorities: Authority[];
}

interface Authority {
  name: string;
  resource: string;
  action: string;
}

interface AuthContextType {
  user: UserProfile | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  hasAuthority: (authority: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const response = await api.get('/user/profile');
      setUser(response.data);
    } catch {
      setUser(null);
    }
  };

  const login = async (username: string, password: string) => {
    const response = await api.post('/auth/login', { username, password });
    setUser(response.data);
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  const hasAuthority = (authority: string): boolean => {
    return user?.authorities.some(a => a.name === authority) ?? false;
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated: user !== null,
      hasAuthority
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
```

#### 3. Protected Route

```typescript
// components/ProtectedRoute.tsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};
```

---

### Vanilla JavaScript (Fetch API)

```javascript
// auth.js
const API_URL = 'http://localhost:8081/api/v1';

async function login(username, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // CRITICAL: Include cookies
    body: JSON.stringify({ username, password })
  });

  if (!response.ok) throw new Error('Login failed');
  return response.json();
}

async function refreshToken() {
  const response = await fetch(`${API_URL}/auth/refresh-token`, {
    method: 'POST',
    credentials: 'include'
  });

  return response.ok;
}

async function logout() {
  await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include'
  });
}

async function fetchWithAuth(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    credentials: 'include'
  });

  if (response.status === 401) {
    const refreshed = await refreshToken();
    if (refreshed) {
      return fetch(url, { ...options, credentials: 'include' });
    }
    window.location.href = '/login';
  }

  return response;
}
```

---

## Security Considerations

### 1. CORS Configuration

The backend allows requests from `http://localhost:4200` with credentials enabled.

**Frontend Requirements**:
- Must use `withCredentials: true` (Axios) or `credentials: 'include'` (Fetch)
- Origin must match backend CORS configuration

### 2. Cookie Security

- **HttpOnly**: Cookies cannot be accessed via JavaScript (prevents XSS attacks)
- **Secure**: Cookies only sent over HTTPS in production
- **SameSite=None**: Required for cross-origin requests (localhost development)

### 3. Token Expiration

| Token Type | Expiry | Action on Expiry |
|------------|--------|------------------|
| Access Token | 15 minutes | Call `/auth/refresh-token` |
| Refresh Token | 7 days | User must login again |

### 4. Token Rotation

- Each refresh generates NEW tokens
- Old refresh token is immediately revoked
- Reusing old token triggers security alert and revokes entire token family

### 5. Best Practices

✅ **DO**:
- Always include `withCredentials: true` or `credentials: 'include'`
- Implement automatic token refresh on 401 errors
- Store user profile in memory/state (not localStorage)
- Clear user state on logout

❌ **DON'T**:
- Try to access cookies via JavaScript
- Store tokens in localStorage/sessionStorage
- Manually manage cookie expiration
- Send tokens in Authorization header (cookies handle this)

---

## Testing Guide

### Postman Configuration

1. **Enable Cookie Handling**:
   - Settings → General → Enable "Automatically follow redirects"
   - Settings → General → Enable "Send cookies"

2. **Test Login**:
```
POST http://localhost:8081/api/v1/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "Admin@123"
}
```

3. **View Cookies**:
   - Click "Cookies" link below Send button
   - Should see `JWT_TOKEN` and `JWT_REFRESH_TOKEN`

4. **Test Protected Endpoint**:
```
GET http://localhost:8081/api/v1/user/profile
```
Cookies sent automatically.

### Browser DevTools

1. **View Cookies**:
   - Open DevTools → Application → Cookies
   - Select `http://localhost:8081`
   - See `JWT_TOKEN` and `JWT_REFRESH_TOKEN`

2. **Monitor Network**:
   - Network tab → Check "Preserve log"
   - Look for `Cookie` header in requests
   - Look for `Set-Cookie` header in responses

---

## Troubleshooting

### Issue: "No cookies received after login"

**Causes**:
- Missing `withCredentials: true` or `credentials: 'include'`
- CORS origin mismatch
- Browser blocking third-party cookies

**Solution**:
```typescript
// Ensure credentials are included
fetch(url, { credentials: 'include' })
// or
axios.get(url, { withCredentials: true })
```

### Issue: "401 Unauthorized on every request"

**Causes**:
- Cookies not being sent
- Access token expired and refresh not working

**Solution**:
1. Check browser DevTools → Network → Request Headers for `Cookie`
2. Implement auto-refresh interceptor
3. Verify CORS configuration

### Issue: "Refresh token not found"

**Causes**:
- Refresh token expired (7 days)
- Token was revoked (logout or security event)
- Cookie not sent with refresh request

**Solution**:
- Redirect user to login page
- Ensure `withCredentials: true` on refresh request

### Issue: "CORS error"

**Error**: `Access to fetch at 'http://localhost:8081' from origin 'http://localhost:4200' has been blocked by CORS policy`

**Solution**:
- Backend must allow your origin in CORS config
- Frontend must use `withCredentials: true`
- Check that `Access-Control-Allow-Credentials: true` in response headers

---

## API Summary

| Endpoint | Method | Auth Required | Purpose |
|----------|--------|---------------|---------|
| `/auth/register` | POST | No | Create new account |
| `/auth/login` | POST | No | Login and receive cookies |
| `/auth/refresh-token` | POST | Refresh Token | Get new tokens |
| `/auth/logout` | POST | Refresh Token | Logout and revoke tokens |
| `/user/profile` | GET | Access Token | Get current user profile |

---

## Support

For issues or questions:
- Check browser console for errors
- Verify cookies in DevTools
- Check Network tab for request/response details
- Review CORS configuration
- Contact backend team with error details

---

**Last Updated**: January 2024  
**API Version**: v1  
**Backend**: Spring Boot 3.5.7 + Spring Security 6
