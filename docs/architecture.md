# Architecture

This frontend separates state by ownership:

- API/server data: TanStack Query.
- UI filters and pagination: Redux Toolkit.
- Form state: React Hook Form.
- Validation: Zod.

This avoids putting remote data in Redux while still demonstrating modern Redux Toolkit usage where global UI state is appropriate.

## Duplicate Submit Defense

- Submit controls are disabled while mutations are pending.
- Create requests include a generated `Idempotency-Key`.
- Query invalidation only runs after the server confirms persistence.

The backend remains the authority. Frontend prevention improves UX; backend idempotency preserves data integrity.
