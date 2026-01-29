# Supplier Management API - Frontend Integration Guide

## Overview

This guide covers the **Supplier (Fournisseur) Management** API endpoints for the Tricol Supply Chain system. All endpoints require authentication via cookies and specific permissions.

**Base URL**: `http://localhost:8081/api/v1`
## Required Permissions

| Permission | Description | Required For |
|------------|-------------|--------------|
| `FOURNISSEUR_READ` | View suppliers | GET endpoints |
| `FOURNISSEUR_CREATE` | Create/Update/Delete suppliers | POST, PUT, DELETE endpoints |

**Note**: Check user permissions from `/api/v1/auth/me` endpoint before showing UI elements.

---

## API Endpoints

### 1. Get All Suppliers

**Endpoint**: `GET /api/v1/fournisseurs`

**Permission**: `FOURNISSEUR_READ`

**Response** (200 OK):
```json
[
  {
    "id": 1,
    "raisonSociale": "ABC Supplies Ltd",
    "adresse": "123 Rue Commerce",
    "ville": "Casablanca",
    "personneContact": "Ahmed Benali",
    "email": "contact@abc-supplies.ma",
    "telephone": "+212600000000",
    "ice": "001234567890123",
    "dateCreation": "2024-01-15T10:30:00",
    "dateModification": "2024-01-20T14:45:00"
  }
]
```

---

### 2. Get Supplier by ID

**Endpoint**: `GET /api/v1/fournisseurs/{id}`

**Permission**: `FOURNISSEUR_READ`

**Path Parameter**:
- `id` (Long): Supplier ID

**Response** (200 OK):
```json
{
  "id": 1,
  "raisonSociale": "ABC Supplies Ltd",
  "adresse": "123 Rue Commerce",
  "ville": "Casablanca",
  "personneContact": "Ahmed Benali",
  "email": "contact@abc-supplies.ma",
  "telephone": "+212600000000",
  "ice": "001234567890123",
  "dateCreation": "2024-01-15T10:30:00",
  "dateModification": "2024-01-20T14:45:00"
}
```

**Error Responses**:
- `404 Not Found`: Supplier not found
- `403 Forbidden`: Missing `FOURNISSEUR_READ` permission

---

### 3. Create Supplier

**Endpoint**: `POST /api/v1/fournisseurs`

**Permission**: `FOURNISSEUR_CREATE`

**Request Body**:
```json
{
  "raisonSociale": "ABC Supplies Ltd",
  "adresse": "123 Rue Commerce",
  "ville": "Casablanca",
  "personneContact": "Ahmed Benali",
  "email": "contact@abc-supplies.ma",
  "telephone": "+212600000000",
  "ice": "001234567890123"
}
```

**Validation Rules**:
- `raisonSociale`: Required, not blank
- `adresse`: Required, not blank
- `ville`: Required, not blank
- `personneContact`: Required, not blank
- `email`: Required, valid email format
- `telephone`: Required, not blank
- `ice`: Required, exactly 15 digits

**Response** (200 OK):
```json
{
  "id": 1,
  "raisonSociale": "ABC Supplies Ltd",
  "adresse": "123 Rue Commerce",
  "ville": "Casablanca",
  "personneContact": "Ahmed Benali",
  "email": "contact@abc-supplies.ma",
  "telephone": "+212600000000",
  "ice": "001234567890123",
  "dateCreation": "2024-01-15T10:30:00",
  "dateModification": "2024-01-15T10:30:00"
}
```

**Error Responses**:
- `400 Bad Request`: Validation errors
- `403 Forbidden`: Missing `FOURNISSEUR_CREATE` permission

---

### 4. Update Supplier

**Endpoint**: `PUT /api/v1/fournisseurs/{id}`

**Permission**: `FOURNISSEUR_CREATE`

**Path Parameter**:
- `id` (Long): Supplier ID

**Request Body**:
```json
{
  "raisonSociale": "ABC Supplies Ltd - Updated",
  "adresse": "456 Rue Nouvelle",
  "ville": "Rabat",
  "personneContact": "Ahmed Benali",
  "email": "new-contact@abc-supplies.ma",
  "telephone": "+212600000001",
  "ice": "001234567890123"
}
```

**Response** (200 OK):
```json
{
  "id": 1,
  "raisonSociale": "ABC Supplies Ltd - Updated",
  "adresse": "456 Rue Nouvelle",
  "ville": "Rabat",
  "personneContact": "Ahmed Benali",
  "email": "new-contact@abc-supplies.ma",
  "telephone": "+212600000001",
  "ice": "001234567890123",
  "dateCreation": "2024-01-15T10:30:00",
  "dateModification": "2024-01-20T15:00:00"
}
```

**Error Responses**:
- `400 Bad Request`: Validation errors
- `404 Not Found`: Supplier not found
- `403 Forbidden`: Missing `FOURNISSEUR_CREATE` permission

---

### 5. Delete Supplier

**Endpoint**: `DELETE /api/v1/fournisseurs/{id}`

**Permission**: `FOURNISSEUR_CREATE`

**Path Parameter**:
- `id` (Long): Supplier ID

**Response** (200 OK):
```json
"Fournisseur avec id 1 est supprimé"
```

**Error Responses**:
- `404 Not Found`: Supplier not found
- `403 Forbidden`: Missing `FOURNISSEUR_CREATE` permission

---

## Data Models

### Supplier (Fournisseur)

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `id` | Long | - | Auto-generated | Unique identifier |
| `raisonSociale` | String | Yes | Not blank | Company name |
| `adresse` | String | Yes | Not blank | Address |
| `ville` | String | Yes | Not blank | City |
| `personneContact` | String | Yes | Not blank | Contact person name |
| `email` | String | Yes | Valid email | Contact email |
| `telephone` | String | Yes | Not blank | Phone number |
| `ice` | String | Yes | 15 digits | ICE number (Moroccan tax ID) |
| `dateCreation` | DateTime | - | Auto-generated | Creation timestamp |
| `dateModification` | DateTime | - | Auto-updated | Last modification timestamp |

---

## Angular Implementation

### 1. Supplier Model

```typescript
// models/supplier.model.ts
export interface Supplier {
  id?: number;
  raisonSociale: string;
  adresse: string;
  ville: string;
  personneContact: string;
  email: string;
  telephone: string;
  ice: string;
  dateCreation?: string;
  dateModification?: string;
}

export interface CreateSupplierRequest {
  raisonSociale: string;
  adresse: string;
  ville: string;
  personneContact: string;
  email: string;
  telephone: string;
  ice: string;
}

export interface UpdateSupplierRequest {
  raisonSociale: string;
  adresse: string;
  ville: string;
  personneContact: string;
  email: string;
  telephone: string;
  ice: string;
}
```

---

### 2. Supplier Service



## Best Practices

1. **Permission Checks**: Always check `FOURNISSEUR_READ` and `FOURNISSEUR_CREATE` permissions before showing UI elements
2. **Form Validation**: Implement client-side validation matching backend rules
3. **Error Handling**: Display user-friendly error messages
4. **Loading States**: Show loading indicators during API calls
5. **Confirmation Dialogs**: Ask for confirmation before deleting
6. **ICE Validation**: Ensure ICE number is exactly 15 digits
7. **Email Validation**: Use proper email validation
8. **Credentials**: Always include `withCredentials: true` in HTTP requests

---

## Summary

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/api/v1/fournisseurs` | GET | `FOURNISSEUR_READ` | List all suppliers |
| `/api/v1/fournisseurs/{id}` | GET | `FOURNISSEUR_READ` | Get supplier details |
| `/api/v1/fournisseurs` | POST | `FOURNISSEUR_CREATE` | Create supplier |
| `/api/v1/fournisseurs/{id}` | PUT | `FOURNISSEUR_CREATE` | Update supplier |
| `/api/v1/fournisseurs/{id}` | DELETE | `FOURNISSEUR_CREATE` | Delete supplier |

---

