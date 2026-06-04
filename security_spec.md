# Security Specification for CineIndie

## 1. Data Invariants
- **Films**: A film document must have a `title`, `directorId`, and `year`. Only admins can change the `status` or `featured` fields.
- **Directors**: Director profiles can only be created or modified by admins.
- **Screenings**: Screenings must reference a valid `filmId`. Only admins can approve screenings.
- **Users**: Users can only read and write their own profile and watchlist.
- **Donations**: Donation records are immutable once created.
- **Chat**: Chat messages must belong to a signed-in user and be tied to a specific film.

## 2. The "Dirty Dozen" Payloads (Denial Targets)

1. **Self-Promotion**: User attempts to approve their own film by seting `status: "approved"`.
2. **Identity Spoofing**: User attempts to create a film with a `directorId` they don't own (though here directors are global admins-only managed).
3. **Ghost Fields**: User attempts to add `isAdmin: true` to their user document.
4. **ID Poisoning**: User attempts to create a document with a 2KB string as ID.
5. **Relationship Orphan**: User attempts to book a seat for a non-existent screening.
6. **Price Tampering**: User attempts to update a screening price.
7. **Bypass Limits**: User attempts to book more seats than available in a screening (enforced by rules and transactions).
8. **PII Leak**: Non-admin attempts to read the `donations` collection.
9. **History Manipulation**: User attempts to delete a donation record from `users/{userId}/donations`.
10. **Chat Hijack**: User attempts to post a chat message as another user (`userName` spoofing).
11. **Negative Booking**: User attempts to book -5 seats.
12. **Future Poisoning**: User attempts to set `createdAt` to a date 10 years in the future.

## 3. Test Runner (Draft)
The `firestore.rules` will be tested against these cases. Each should return `PERMISSION_DENIED`.
