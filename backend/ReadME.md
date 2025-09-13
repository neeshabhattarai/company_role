# Multi-Tenant Notes Application

## Overview

This is a **multi-tenant note-taking application** with **role-based access control** and **subscription plans**.  
It supports multiple tenants, such as `Acme` and `Globex`, while ensuring strict isolation of tenant data.

---

## Multi-Tenancy Approach

We use a **shared schema with a `tenantId` column**:

- **Shared schema:** All users and notes are stored in the same database collections (`users` and `notes`).
- **Tenant isolation:** Each record includes a `tenantId` field (e.g., `Acme` or `Globex`). API queries filter by `tenantId`, ensuring tenants only access their own data.
- **Benefits:**
  - Easy to maintain a single database.
  - Adding new tenants requires no schema changes.
  - Role-based access and subscription limits are easily enforced.

> Example note record:

```json
{
  "_id": "note123",
  "tenantId": "Acme",
  "content": "This is a note for Acme tenant",
  "createdBy": "user123"
}
```
