# BANAGAR — Sales Campaign 360 module (implementation specification)

Status: specification only; no application changes, release, installation or deployment.

## Placement
Sales > Campaigns > 360° Gallery Campaign. RTL Persian-first UI, compact icon navigation; palette navy/charcoal/orange/blue/purple/yellow, no green.

## Data contracts
Campaign(id, title, status[draft|review|approved|sending|paused|completed], createdBy, approvedBy, approvedAt, channels, scheduledAt).
CampaignItem(campaignId, productId, imageIds, technicalDocumentIds, catalogIds, drawingIds).
CampaignRecipient(campaignId, customerId, contactId, channel, consentStatus, deliveryStatus, responseStatus, assignedSalesperson).
CampaignMessage(campaignId, templateId, personalizedText, attachmentIds, revision).
CampaignAction(campaignId, recipientId, type[quote_request|follow_up|call|task], dueAt, ownerId, state).
CampaignAudit(actor, action, timestamp, before, after).

## Workflow
1. Select gallery products from existing product and library records; show photos beside specs.
2. Select eligible opted-in recipients and channels, deduplicate and validate numbers.
3. Hadi voice command -> speech-to-text -> structured intent -> validate products/contacts/permissions -> draft only.
4. Compose respectful Persian introduction with actual product specs, documents and catalog attachments. Never invent missing specifications.
5. Preview message, exact attachments, recipient count, and channel. Authorized manager approves before sending.
6. Dispatch via officially supported channel integration; do not assume WhatsApp bulk messaging or delivery/read receipts are available without an authorized integration.
7. Log per-recipient send outcomes and available responses; convert replies to sales actions or pre-invoice drafts.
8. Follow-up reminder default two days after quote delivery, editable; actual sending requires applicable approval.

## Integration and safety
Reuse existing product, customer, document, pre-invoice, permissions and library identifiers. Offline mobile cache with encrypted sync and conflict resolution to Windows server; never overwrite newer records silently. Persist files and metadata in full backups. Prevent duplicate sends with idempotency keys. Require consent/opt-out handling, role checks and audit logs. No production activation until tests pass.

## Acceptance tests
- Product with image, PDF, drawing and specs creates complete preview.
- Multiple products generate distinct accurate technical sections.
- Missing specs blocks unsupported claims.
- Duplicate or opted-out recipients excluded.
- Unauthorized user cannot approve or dispatch.
- No send before approval; no double send on retry.
- Offline campaign drafts survive restart and sync after reconnection.
- Replies generate assigned follow-up tasks; reminder at +2 days.
- Failed channel connection produces visible error, not false success.
- Existing app update, voice and pre-invoice functions remain intact.
