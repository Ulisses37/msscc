# Manual membership and donation entry

This guide covers adding a single membership or donation record by hand from the admin portal.
It is for admins and testers. To add many records at once, see
[Membership CSV import](membership-csv-import.md) and [Donation CSV import](donation-csv-import.md).
Admins can also find short versions of these rules under **Documentation & Help** in the portal.

## Manual membership entry

Admins with Finances permission and executive admins can use **Memberships > Add membership**
to enter historical records or record current payments already received offline, without checkout.

- Enter the required first name, last name, membership type, and record status. Choose **Unknown**
  status when necessary. Leave unknown optional contacts, amounts, dates, and payment facts blank;
  enter `0.00` only when zero is known. An active record with unknown expiration does not confirm
  current eligibility.
- **Manual entry** describes the record's origin. **Payment method** separately describes how an
  offline payment was received, such as cash or check. Do not guess either payment status or method
  from historical reference text.
- Select **Review membership**, check the proposed facts, and use **Back to edit** for corrections.
  Nothing is created until **Confirm and save membership**. Canceling before submission creates
  nothing. Saving creates a separate record, not a merge with existing memberships or annual history.
- Saving does not process or charge a payment, send a receipt, or obtain mailing-list consent or
  change subscriptions. The recorded payment status describes supplied facts, not a payment run by
  this form. Individual email correspondence remains separate from mailing-list subscription.
- After confirmation, the list refreshes and **View saved membership** opens the saved record even
  if search or pagination hides it. If a save cannot be confirmed, check the membership list before
  retrying to avoid duplicates. A details-loading error after confirmation does not mean saving failed.

## Manual donation entry

Admins with Finances permission and executive admins can use **Donations > Add donation** to
record historical donations or current payments already received offline, without checkout.

- Enter the required positive USD amount and actual donation date, which cannot be in the future.
  Leave unknown historical names, email, and address blank. Missing names do not mean anonymous.
- Select **Anonymous donation** only when anonymity is intended. Names and address are not retained
  for anonymous donations; an optional email can still be retained internally. Avoid identifying
  information in the message, which is not automatically anonymized.
- **Manual** describes the record's origin. **Payment method** separately describes cash or check;
  leave it unknown when not recorded. Do not infer the method from reference text. An optional
  external reference is separate from the internal reference generated on save.
- Select **Review donation**, verify the facts, and use **Back to edit** for corrections. Nothing is
  created until **Confirm and save donation**. Saving creates a separate completed record, not an
  update or merge with an existing donation. Completed describes money already received.
- Saving does not process or charge a payment, send an automatic receipt, add an online
  processing-cost contribution, obtain mailing-list consent, or change subscriptions. The recorded
  total equals the donation amount. Individual email correspondence is separate from subscriptions.
- The list refreshes after saving. **View saved donation** opens saved details even when search or
  pagination hides the record. If saving cannot be confirmed, check the donation list before retrying
  to avoid duplicates. A details-loading error after confirmation does not mean saving failed.
