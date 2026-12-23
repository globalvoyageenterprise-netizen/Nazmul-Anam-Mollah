# Firestore Security Specification

## 1. Data Invariants
1. **Admin Authority**: Only verified admin accounts (`globalvoyageenterprise@gmail.com` or `nazmulanammollah@gmail.com` with `email_verified == true`, or a document present in `/admins/{uid}`) may mutate `site_config`, `projects`, `skills`, `media_assets`, moderate `blog_comments`, read/manage `contact_messages`, `newsletter_subscribers`, `analytics_events`, or change user roles/activation status.
2. **Draft Isolation**: Visitors and regular users cannot read or list `blog_posts` unless `status == 'published'`.
3. **Comment Moderation & Identity**: Regular users may only create `blog_comments` where `authorUid == request.auth.uid`, `status == 'pending'`, and `exists(/databases/$(database)/documents/blog_posts/$(incoming().postId))`.
4. **PII Isolation**: Contact messages, newsletter emails, and `/users/{userId}/private/info` are strictly isolated from non-owners and non-admins.
5. **No Self-Role Escalation**: Users creating `/users/{userId}` may only set `role == 'user'` and `isActive == true`, and cannot mutate `role` or `isActive` on update.
6. **Temporal Integrity & Strict Keys**: Every write validates required/allowed keys (`hasAll` / `hasOnly`), `request.time` timestamps, and strict string/array size limits.

## 2. The "Dirty Dozen" Payloads
1. Unauthenticated user attempts to update `/site_config/homepage` -> `PERMISSION_DENIED`.
2. Regular user attempts to create `/projects/proj_1` -> `PERMISSION_DENIED`.
3. Regular user attempts to list `blog_posts` without filtering `status == 'published'` -> `PERMISSION_DENIED`.
4. Unauthenticated user attempts to read `/contact_messages/msg_1` -> `PERMISSION_DENIED`.
5. Attacker submits `/contact_messages/msg_1` with `status: 'replied'` and extra `isAdmin: true` ghost field -> `PERMISSION_DENIED`.
6. User creates `/users/{uid}` with `role: 'admin'` -> `PERMISSION_DENIED`.
7. User updates `/users/{uid}` attempting to change `role` to `'admin'` -> `PERMISSION_DENIED`.
8. User reads another user's `/users/{otherUid}/private/info` -> `PERMISSION_DENIED`.
9. User creates `/blog_comments/c1` with `authorUid` set to another UID or `status: 'approved'` -> `PERMISSION_DENIED`.
10. User creates `/blog_comments/c1` referencing a non-existent `postId` -> `PERMISSION_DENIED`.
11. Attacker sends a 2KB document ID to `/contact_messages/{2KB_id}` -> `PERMISSION_DENIED`.
12. Spoofed admin email with `email_verified: false` attempts to delete a project -> `PERMISSION_DENIED`.
