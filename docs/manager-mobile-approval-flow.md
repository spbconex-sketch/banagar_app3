# Banagar 16.1.1 — Manager-approved colleague invitation workflow

Status: specification only. No notification, SMS, account creation or permission changes are deployed.

1. Applicant submits name and phone. Create pending request; do not grant access.
2. Send authenticated approval notification to manager's registered mobile app (push notification with deep link); SMS may alert but must not authorize by reply alone.
3. Manager signs in with strong authentication and reviews identity, proposed company role and module-level permissions; approve or deny explicitly.
4. Backend records approver ID, timestamp, role, scopes and audit event. Issue short-lived single-use invite token only after approval.
5. Deliver invite securely to applicant's verified phone using configured SMS provider; applicant proves phone ownership with OTP, accepts invite, and sets own password or passkey. Never send permanent passwords by SMS.
6. Enforce permissions on server for every API request (deny by default); UI visibility is not authorization. Separate financial, project, drawings, AI agents, user administration. Require explicit approval for sensitive agent actions.
7. Manager can revoke sessions, disable user and adjust role; log all changes.
8. Security tests: forged approvals, replayed invites, expired OTP, duplicate requests, push spoofing, SMS delivery failure, role escalation, revocation, offline devices and account recovery.
9. Prerequisites: backend deployment, authenticated manager account, push infrastructure, SMS provider, database migrations and secrets. Keep existing accounts and passwords unchanged.

Release only after integration tests and manager acceptance on device.
