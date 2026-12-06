# Database schema

Entity-relationship diagrams for the MSSCC backend, generated from the Django models in
`backend/<app>/models.py`. The database is PostgreSQL. Each foreign key note gives the target
model and its `on_delete` behavior, for example `media.MediaAsset, SET_NULL`.

Columns ending in `_encrypted` are `EncryptedTextField` columns (`backend/config/fields.py`). They
store Fernet ciphertext and decrypt only through the application, using the keyring in
`FIELD_ENCRYPTION_KEYS`. Losing those keys makes the encrypted data unreadable, even from a backup.

Where a diagram shows `id` as the primary key, the model uses Django's automatic `id` column.

## Overview

Relationships only. The sections below list the fields for each domain.

```mermaid
erDiagram
    ADMIN_USER_ACCOUNTS ||--o{ DONATION_IMPORT_BATCH : "creates"
    ADMIN_USER_ACCOUNTS ||--o{ MEMBERSHIP_IMPORT_BATCH : "creates"
    ADMIN_USER_ACCOUNTS }o--o{ AUTH_GROUP : "in_groups"
    ADMIN_USER_ACCOUNTS }o--o{ AUTH_PERMISSION : "has_permissions"

    PAGE ||--o{ CONTENT : "has_content"
    MEDIA_ASSET ||--o{ CONTENT : "used_by"
    MEDIA_ASSET ||--o{ STATIC_IMAGE : "backing_asset"

    MEDIA_ASSET ||--o{ EVENT : "thumbnail"
    EVENT ||--o{ EVENT_IMAGE : "additional_images"
    MEDIA_ASSET ||--o{ EVENT_IMAGE : "image_asset"
    EVENT ||--o{ VOLUNTEER_SLOT : "has_slots"
    VOLUNTEER_SLOT ||--o{ VOLUNTEER_SIGNUP : "receives"

    DONATION_IMPORT_BATCH ||--o{ DONATION : "imported_as"
    MEMBERSHIP_IMPORT_BATCH ||--o{ MEMBERSHIP : "imported_as"
    MEMBERSHIP ||--o{ MEMBERSHIP_ANNUAL_HISTORY : "annual_states"

    MEDIA_ASSET ||--o{ BOARD_MEMBER : "photo"
    MEDIA_ASSET ||--o{ PARTNER : "logo"
```

Standalone tables with no foreign keys (`SUBSCRIBER`, `ADMIN_SUPPORT`, `DAILY_VISIT`,
`STORAGE_USAGE_SNAPSHOT`, and `ADMIN_TABLE_REVISION`) are left out of the overview.

## Accounts and permissions

`accounts.AdminUser` is the only account type. Every account is an admin account; there is no
public user login. Executive admins (`is_executive`) can use every section and manage other admin
accounts. `permissions_data` holds the per-section permissions, such as Finances, Events, and
Media Management, that executives set on the admin Permissions page. `AdminUser` also inherits
Django's standard user fields (`password`, `first_name`, `last_name`, `is_staff`, `is_superuser`,
`last_login`, and so on), which are not repeated in the diagram.

```mermaid
erDiagram
    ADMIN_USER_ACCOUNTS ||--o{ DONATION_IMPORT_BATCH : "creates"
    ADMIN_USER_ACCOUNTS ||--o{ MEMBERSHIP_IMPORT_BATCH : "creates"
    ADMIN_USER_ACCOUNTS }o--o{ AUTH_GROUP : "in_groups"
    ADMIN_USER_ACCOUNTS }o--o{ AUTH_PERMISSION : "has_permissions"

    ADMIN_USER_ACCOUNTS {
        bigint id PK
        string email UK "login field"
        boolean is_executive
        json permissions_data
        datetime updated_at
    }

    AUTH_GROUP {
        int id PK
        string name UK
    }

    AUTH_PERMISSION {
        int id PK
        string codename
        string name
    }

    DONATION_IMPORT_BATCH {
        uuid batch_id PK
        string fingerprint UK
        bigint created_by FK "accounts.AdminUser, PROTECT"
        datetime created_at
    }

    MEMBERSHIP_IMPORT_BATCH {
        uuid batch_id PK
        string fingerprint UK
        bigint created_by FK "accounts.AdminUser, PROTECT"
        datetime created_at
    }
```

## Content and media

`PAGE` and `CONTENT` back the admin page editor. Each content block stores English and Japanese
text side by side. `MEDIA_ASSET` rows point to files in object storage (Cloudflare R2 in
production, MinIO locally), and most image fields across the schema reference it.

```mermaid
erDiagram
    PAGE ||--o{ CONTENT : "has_content"
    MEDIA_ASSET ||--o{ CONTENT : "used_by"
    MEDIA_ASSET ||--o{ STATIC_IMAGE : "backing_asset"

    PAGE {
        int page_id PK
        string page_slug UK
        string page_title_en
        string page_title_ja
        datetime created_at
        datetime updated_at
    }

    CONTENT {
        int content_id PK
        int page_id FK "page.Page, SET_NULL"
        int media_asset FK "media.MediaAsset, SET_NULL"
        int display_order
        string content_type
        text content_en
        text content_ja
        string import_key UK
        string image_alignment
        int image_width
    }

    MEDIA_ASSET {
        int id PK
        string file_name
        string file "upload_to public/"
        string file_type
        bigint file_size
        string alt_text_en
        string alt_text_ja
        boolean is_visible_to_gallery
        datetime created_at
    }

    STATIC_IMAGE {
        int static_image_id PK
        text display_name
        int media_asset FK "media.MediaAsset, SET_NULL"
    }
```

## Events and volunteering

```mermaid
erDiagram
    MEDIA_ASSET ||--o{ EVENT : "thumbnail"
    EVENT ||--o{ EVENT_IMAGE : "additional_images"
    MEDIA_ASSET ||--o{ EVENT_IMAGE : "image_asset"
    EVENT ||--o{ VOLUNTEER_SLOT : "has_slots"
    VOLUNTEER_SLOT ||--o{ VOLUNTEER_SIGNUP : "receives"

    MEDIA_ASSET {
        int id PK
        string file_name
        string file_type
    }

    EVENT {
        int event_id PK
        text title_en
        text title_ja
        text description_en
        text description_ja
        text location_en
        text location_ja
        datetime start_datetime
        datetime end_datetime
        int volunteer_slots
        boolean is_published
        boolean send_volunteer_reminders
        datetime reminder_sent_at
        datetime announcement_sent_at
        int media_asset FK "media.MediaAsset, SET_NULL"
        string calendar_link
        float thumbnail_crop_x
        float thumbnail_crop_y
        float thumbnail_crop_width
        float thumbnail_crop_height
        datetime created_at
        datetime updated_at
    }

    EVENT_IMAGE {
        int event_image_id PK
        int event FK "events.Event, CASCADE"
        int media_asset FK "media.MediaAsset, SET_NULL"
        text caption_en
        text caption_ja
        int display_order
        int image_width
        string image_alignment
    }

    VOLUNTEER_SLOT {
        int volunteer_slot_id PK
        int event FK "events.Event, CASCADE"
        string position_name
        text description
        datetime start_datetime
        datetime end_datetime
        int capacity
        int filled_count
    }

    VOLUNTEER_SIGNUP {
        int volunteer_signup_id PK
        uuid cancellation_token UK
        int slot FK "events.VolunteerSlot, CASCADE, nullable"
        string first_name
        string last_name
        string email
        string phone
        text comments
        string status
        datetime submitted_at
    }
```

## Donations and memberships

Donor and member contact details are encrypted at rest. `DONATION_IMPORT_BATCH` and
`MEMBERSHIP_IMPORT_BATCH` record each confirmed CSV import. Each batch stores a unique fingerprint of the imported
records, so the same import cannot be saved twice.
`ADMIN_TABLE_REVISION` stores a revision counter that lets the admin tables refresh when records
change.

```mermaid
erDiagram
    ADMIN_USER_ACCOUNTS ||--o{ DONATION_IMPORT_BATCH : "creates"
    ADMIN_USER_ACCOUNTS ||--o{ MEMBERSHIP_IMPORT_BATCH : "creates"
    DONATION_IMPORT_BATCH ||--o{ DONATION : "imported_as"
    MEMBERSHIP_IMPORT_BATCH ||--o{ MEMBERSHIP : "imported_as"
    MEMBERSHIP ||--o{ MEMBERSHIP_ANNUAL_HISTORY : "annual_states"

    ADMIN_USER_ACCOUNTS {
        bigint id PK
        string email UK
    }

    DONATION {
        int donation_id PK
        text donor_first_name_encrypted
        text donor_last_name_encrypted
        text donor_email_encrypted
        text donor_address_encrypted
        decimal amount
        boolean contribute_to_processing_costs
        decimal processing_cost_contribution
        decimal total_amount
        string currency
        datetime completed_at
        date donation_date
        boolean is_anonymous
        text message
        string payment_status
        string reference_id
        string record_source
        string payment_method
        string external_reference
        datetime created_at
        datetime receipt_sent_at
        uuid import_batch FK "donations.DonationImportBatch, PROTECT, nullable"
    }

    DONATION_IMPORT_BATCH {
        uuid batch_id PK
        string fingerprint UK
        bigint created_by FK "accounts.AdminUser, PROTECT"
        datetime created_at
    }

    MEMBERSHIP_IMPORT_BATCH {
        uuid batch_id PK
        string fingerprint UK
        bigint created_by FK "accounts.AdminUser, PROTECT"
        datetime created_at
    }

    MEMBERSHIP {
        int membership_id PK
        text first_name_encrypted
        text last_name_encrypted
        text email_encrypted
        text phone_encrypted
        text address_encrypted
        string membership_type
        decimal membership_price
        decimal amount_paid
        datetime completed_at
        date start_date
        date end_date
        date renewal_date
        string payment_status
        string payment_method
        string record_source
        uuid import_batch FK "donations.MembershipImportBatch, PROTECT, nullable"
        string reference_id
        string checkout_reference UK
        string stripe_payment_intent_id UK
        string membership_option_id
        decimal expected_amount
        boolean contribute_to_processing_costs
        decimal processing_cost_contribution
        decimal base_amount
        string currency
        string status
        text notes
        datetime created_at
        datetime updated_at
        datetime receipt_sent_at
        date expiry_reminder_for
    }

    MEMBERSHIP_ANNUAL_HISTORY {
        int membership_annual_history_id PK
        int membership FK "donations.Membership, CASCADE"
        int year
        boolean is_active
    }

    ADMIN_TABLE_REVISION {
        string table_name PK "donations or memberships"
        bigint revision
        datetime changed_at
    }
```

## People shown on the site

```mermaid
erDiagram
    MEDIA_ASSET ||--o{ BOARD_MEMBER : "photo"
    MEDIA_ASSET ||--o{ PARTNER : "logo"

    MEDIA_ASSET {
        int id PK
        string file_name
        string file_type
    }

    BOARD_MEMBER {
        int board_member_id PK
        text display_name_en
        text display_name_ja
        int display_order
        string external_link
        int media_asset FK "media.MediaAsset, SET_NULL"
        text role_en
        text role_ja
        date start_date
        text caption_en
        text caption_ja
    }

    PARTNER {
        int partner_id PK
        text display_name_en
        text display_name_ja
        text category_en
        text category_ja
        string website_url
        decimal contribution_amount
        boolean is_visible
        boolean media_is_visible
        int display_order
        int media_asset FK "media.MediaAsset, SET_NULL"
        datetime created_at
        datetime updated_at
    }
```

## Standalone tables

Email subscribers, admin support requests, and dashboard analytics. None of these tables has a
foreign key.

```mermaid
erDiagram
    SUBSCRIBER {
        int id PK
        string email UK
        string status
        string source
        datetime subscribed_at
        datetime unsubscribed_at
        boolean provider_synced
        string confirmation_token_hash "indexed"
        datetime confirmation_sent_at
        datetime confirmation_expires_at
    }

    ADMIN_SUPPORT {
        int id PK
        text name
        string email
        text subject
        text description
        datetime created_at
        boolean is_deleted
    }

    DAILY_VISIT {
        int id PK
        date date UK
        int count
    }

    STORAGE_USAGE_SNAPSHOT {
        int id PK "singleton row, default 1"
        bigint used_bytes
        int object_count
        bigint reserved_bytes
        bigint capacity_bytes
        datetime last_synced_at
        string sync_state
        text sync_error
    }
```

## Legacy apps

Some backend folders are left over from before apps were consolidated. They define no models that
the current code uses:

- `admin_users` contains an early `AdminUser` model that was replaced by `accounts.AdminUser`. It
  has no migrations, so it creates no table, and its URLs are not routed.
- `static_image`, `volunteer_signup`, and `volunteer_slots` contain only migration history. Their
  models now live in `media` and `events`.
- `translations` is an empty app scaffold and is not installed.

## Keeping this file current

Update the matching diagram in the same pull request as any model change, so the field lists keep
matching the models.
