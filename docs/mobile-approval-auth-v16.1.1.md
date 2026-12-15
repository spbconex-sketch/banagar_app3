# Banagar 16.1.1 — Admin-approved mobile authentication

Status: design specification only; not deployed and no SMS provider connected.

## Enrollment
1. Admin enters a collaborator/user's mobile number in E.164 format and chooses role (user or collaborator), then explicitly approves invitation.
2. Backend creates pending invitation tied to phone, role and expiry. Never treat a phone number alone as proof of ownership.
3. Send one-time code via configured SMS provider; verify code server-side (short TTL, single use, rate limits, resend cooldown, attempt limits).
4. Activate account only after both admin approval and successful phone ownership verification.
5. Admin may revoke access and change role; log all changes.

## Password recovery
Allow recovery only for verified approved phone numbers. Send short-lived one-time code, validate server-side, invalidate sessions as appropriate. Avoid user enumeration in messages.

## Security and release
Do not store OTP in plaintext or put SMS credentials in GitHub/client code. Use server secrets, HTTPS, secure sessions and audit logs. Test expired/wrong/reused codes, unauthorized enrollment, duplicate phones, lost phones, revocation and provider outage. Existing users/passwords must remain unchanged until migration is explicitly approved.

## Dependencies
An active SMS provider and deployable secure backend are required before real activation. ChatGPT Plus is not an SMS or backend service.
