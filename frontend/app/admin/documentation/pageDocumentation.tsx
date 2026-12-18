import { getPage } from '../dashboard/pageDisplay';

export type InstructionVariant = 'note' | 'tip' | 'warning';

// A plain string renders as a normal bullet.
// An object lets you style the whole line as a callout (note / tip / warning).
//
// Inline markup supported inside any string:
//   **bold**   *italic*   {pink|text}  {teal|text}  {green|text}  {red|text}  {gray|text}
// (Nesting, such as bold inside a color, is not supported.)
export type Instruction =
  | string
  | { text: string; variant?: InstructionVariant };

export interface AdminPageInfo {
  pageName: string;
  pageDescription: string;
  permissionNeeded: string; // "None", "Executive", Matches permission in permissionData
  pageInstructions: Instruction[]; // an array so you can have multiple lines
}

export function canViewPage(
  page: AdminPageInfo,
  admin: { isExecutive: boolean; permissionData: Record<string, boolean> }
): boolean {
  if (admin.isExecutive) return true;                  // executives see everything
  if (page.permissionNeeded === "None") return true;   // open to all admins
  if (page.permissionNeeded === "Executive") return false;
  return !!admin.permissionData[page.permissionNeeded];
}

// Name and Description pulled from frontend\app\admin\dashboard\pageDisplay.tsx for consistency
// Array of pageInstructions allows for easy multi line explanations
export const adminPageList: AdminPageInfo[] = [
  {
    pageName: "Dashboard",
    pageDescription: "Homepage for all admins",
    permissionNeeded: "None",
    pageInstructions: [
      "The {pink|Admin Dashboard} is the **homepage** for all admins.",
      "Admins who log in or try to access a page they **do not** have permission to will be returned here.",
      "While the admin dashboard does not provide the ability to alter the website, it provides easily understood analytics about the site.",
      "On the {pink|left side}, there is information about the admin's account, the websites **Image Storage Usage** and the **DeepL Translation Usage**",
      {
        text: "The **Cloudflare R2** Image Storage service and **DeepL** Translation service have a limited amount of use in their free tiers.",
        variant: 'warning',
      },
      "In the {pink|center of the page}, there is a list of all pages the admin has access to and a quick description of the page.",
      "On the {pink|right side}, there is information about the sites statistics summarizing its **viewership, donations, and active memberships**.",
      {
        text: "The summaries do not update automatically and require reloading the page.",
        variant: 'note'
      },
      "At the {pink|bottom of the page}, there are three recent activity carousels; **Events, Memberships, and Donations.**",
      {
        text: "If you click on an event, you will be redirected to the event itself.",
        variant: 'tip'
      },
    ],
  },
  {
    ...getPage("Events"),
    permissionNeeded: "Events",
    pageInstructions: [

    ],
  },
  {
    // The help page filters by permission key. Both membership and donation
    // imports require Finances, so keep their instructions in the same entry.
    pageName: "Finances",
    pageDescription: 'View, search, add, import, and export membership and donation records',
    permissionNeeded: "Finances",
    pageInstructions: [
      '**Membership table**',
      'The {pink|Members} page stores your membership records. Use **Search memberships** '
        + 'to find someone by name, email, or phone.',
      'To see more information, click the {pink|entry itself} inside the table. A side panel '
        + 'will show the member’s contact information, membership dates, and payment details.',
      {
        text: 'If a membership is marked active but has no known expiration date, check your '
          + 'records before treating it as a current membership.',
        variant: 'warning',
      },
      'To **add** a membership, click {pink|Add membership}. Enter the member’s first and last '
        + 'name, membership type, and status, then fill in any other details you know.',
      {
        text: 'Leave optional details blank when you don’t know them. Only enter **0.00** '
          + 'when you know the amount was zero.',
        variant: 'tip',
      },
      'Click **Review membership** to check your entry, then **Confirm and save membership** '
        + 'when you’re ready. Use **Back to edit** if something needs correcting.',
      '**Donation table**',
      'The {pink|Donations} page stores your donation records. Use **Search donations** '
        + 'to find a donor by name or email.',
      'Click the {pink|entry itself} to see the donor’s information, message, and payment '
        + 'details. For online gifts, you can also see any processing-cost contribution '
        + 'and the total payment.',
      'To **add** a donation you’ve already received, click {pink|Add donation}. Enter the '
        + 'amount and the date you received it, along with any donor details you know.',
      'Click **Review donation**, check your entry, then **Confirm and save donation**. '
        + 'Use **Back to edit** if you need to make changes.',
      {
        text: 'Choose **Anonymous donation** only when the donor wants to be anonymous. '
          + 'Their name and address won’t be kept, so don’t include them in the message either. '
          + 'An email address may still be kept internally.',
        variant: 'warning',
      },
      {
        text: 'Adding or importing a record does not charge anyone, send an automatic receipt, '
          + 'or sign them up for the mailing list. It records information you already have.',
        variant: 'note',
      },
      '**Importing several records**',
      'On either page, click {pink|Import from CSV} and download that page’s template. '
        + 'Keep the columns in order and enter one membership or donation per row.',
      {
        text: 'For a $25 donation, enter **25.00** in **amount** and a date like '
          + '**12/08/2026** in **donation_date**. Leave off the dollar sign.',
        variant: 'tip',
      },
      {
        text: 'If you don’t know the amount or date of an older gift, check the original '
          + 'record before importing it rather than guessing.',
        variant: 'warning',
      },
      'Upload your completed CSV to review it. If any errors appear, correct them in your '
        + 'file and upload it again. Review any possible-duplicate warnings before confirming.',
      {
        text: 'Previewing does not save anything. Confirming saves the whole batch or none '
          + 'of it. You can import up to **500 records** at a time.',
        variant: 'note',
      },
      {
        text: 'If an import confirmation is interrupted, retry with the same unchanged '
          + 'file so an existing batch can be recovered without adding it twice.',
        variant: 'tip',
      },
      '**Using and exporting either table**',
      'Click a {pink|column heading} to sort the table. Use the controls below it to '
        + 'change pages or choose how many rows to display.',
      {
        text: 'Click the **X** or press **Escape** to close a details panel. If an email '
          + 'button is available, it opens your email app so you can contact the person directly.',
        variant: 'tip',
      },
      'To download your records, click {pink|Export}, choose **CSV** or **XLSX** (Excel), '
        + 'select the fields you need, then click **Export CSV** or **Export XLSX**.',
      {
        text: 'Your export follows the current search and sort order across all table pages. '
          + 'Up to **100 matches** are shown and exported. For imports, use the downloaded '
          + 'template instead of an exported file.',
        variant: 'note',
      },
      {
        text: 'Downloaded records may contain private contact and payment information. '
          + 'Only share them with people authorized to see it.',
        variant: 'warning',
      },
    ],
  },
    {
    ...getPage("Directors"),
    permissionNeeded: "Board_Members",
    pageInstructions: [
      "The {pink|Directors} page stores a list of all of the MSSCC Officers and Directors.",
      "The entries on this page are reflect on the {teal| User-Side About|Board} page.",
      "From this page, an admin is able to **Add, Update, and Delete** an Officer or Director.",
      "To **create** a new Officer or Director, click the {pink|Add Button} on the top right of each list.",
      "When adding a new Officer, the pop-up will ask for a **Name, Role, Caption, and Image.**",
      {
        text:"An Officer entry needs, at minimum, a Name (English) and a Role (English).",
        variant: 'note'
      },
      "When adding a new Director, the pop-up will ask for a **Name and Image.**",
      {
        text:"A Director entry needs, at minimum, a Name (English).",
        variant: 'note'
      },
      "To **update** or **delete** an existing Officer or Director, click on the {pink|entry itself} inside the list.",
      {
        text:"To add or change an Image, click on the existing one or the placeholder then crop the image to its prefered size.",
        variant:'tip'
      },
      {
        text:"Once an entry has been deleted, it is {red|unrecoverable.}",
        variant: 'warning'
      }
    ],
  },
  {
    ...getPage("Partners"),
    permissionNeeded: "Finances",
    pageInstructions: [
      "The {pink|Partners} page stores a list of all of the Partners, Donors, and Sponsors from the database.",
      "The entries on this page are reflect on the {teal| User-Side Partners} page.",
      "From this page, an admin is able to **Add, Update, and Delete** these entries.",
      "To **create** a new entry, click the {pink|Add Button} on the top right of each list.",
      "A pop-up window will appear asking for the entry's **Name, Webiste, Display Order, Image, and Contribution Amount.**",
      "To **update** or **delete** an existing entry, click on the {pink|entry itself} inside the list.",
      "The pop-up window for updating an entry will contain more information than the create entry.",
      {
        text: "All entries need, at the minimum, a Name (English) in order to be added.",
        variant: 'note'
      },
      {
        text: "If an entry does not have en eligible **Website URL, Contribution Amount, Display Order, or Name** a warning will appear.",
        variant: 'tip'
      },
      {
        text:"To move an entry between lists, use the **Category (English)** drop-down while updating an entry.",
        variant:'tip'
      },
      {
        text:"The **Display Order** value and **Visible** checkbox determine in what *order* and *if* the entry appears on the {teal| User-Side Partners} page.",
        variant:'tip'
      },
      {
        text: "Once an entry has been deleted, it is {red|unrecoverable.}",
        variant: 'warning'
      }
    ],
  },

  {
    ...getPage("Edit Pages"),
    permissionNeeded: "Text_Editing",
    pageInstructions: [
      "This page is dedicated to adding and editing **text** and **image** content on existing public-facing pages. Newly added content is represented as **content blocks**.",
      "The pages affected by this editor are: {teal|Home}, {teal|Program|Events}, {teal|Support}, {teal|Membership}, {teal|About|Board}, and {teal|Partners}.",
      "Use the **Switch Localization** button to switch between English and Japanese page content. Japanese translations can be generated automatically with the **Translate to Japanese** button on text fields and image captions.",
      "Choose which page to edit from the **Select Page** dropdown.",
      "Add new content blocks with the {green|+ Header}, {green|+ Subheader}, {green|+ Paragraph}, and {green|+ Image} buttons under **Add Content**.",
      "Text blocks provide separate **English Text** and **Japanese Text** fields. Image blocks provide an image file, separate **English Caption** and **Japanese Caption** fields, alignment controls, and image-width controls.",
      "To delete a content block, hover over the top right of the block and click the {red|Remove Block} button. Confirm the prompt to remove it from the editor.",
      "To change the order of displayed content blocks, use the **↑ Move Up** and **↓ Move Down** buttons above each block.",
      {
        text: "The **Preview Page** button shows the selected page with your current edits. You do **not** need to save to see the preview.",
        variant: 'tip',
      },
      "The **Save** button saves the content blocks for the selected page, including text, translations, images, captions, order, alignment, and image width.",
      {
        text: "The editor only affects content **dynamically added** through this page. It cannot edit static content that is hardcoded in the website itself.",
        variant: 'warning',
      },
    ],
  },
  {
    ...getPage("Media"),
    permissionNeeded: "Media_Management",
    pageInstructions: [

    ],
  },
  {
    ...getPage("Permissions"),
    permissionNeeded: "Executive",
    pageInstructions: [
      "The {pink|Permissions} page shows a list of all admin accounts.",
      {
        text:"**Executive Admins** are unable to see other **Executives** or the **Developer Admin**.",
        variant:'note'
      },
      {
        text:"Only the **Developer Admin** is able to promote to or demote from the **Executive Admin** rank.",
        variant:'note'
      },
      "To create a new admin account, press the {pink|Add Button} in the top right of the list.",
      "To update or delete an admin account, press on the {pink|account entry itself}.",
      {
        text:"Once all fields have been filled in and the {pink|Add or Save Button} has been pressed a **Reset Password** email will be sent to the provided email. When the password has been set, the admin will be able to log in.",
        variant:'note'
      },
      {
        text:"Once an account has been deleted, it is {red|unrecoverable.}",
        variant: 'warning'
      },
      "An **Executive Admin** will have access to all pages while **Normal Admins** will only have access to the pages they are given permission to.",
      {
        text:"For the **Developer Admin** only, the promotion and demotion is handled by clicking on either the {pink|Promote Admin} button or the {red|Demote Admin} button that appears after hovering over the **Executive Admin** text.",
        variant:'tip'
      },
      "To change an **Normal Admins** individual permissions, click the **Permission** buttons in their entry.",
      {
        text:"The **Executive Admin** rank will take priority over any establish individual permissions.",
        variant: 'note'
      },
      {
        text:"A {pink|Pink Button} indicates that the admin **does** has the permission while the {gray|Gray Button} indicates they **do not** have the permission.",
        variant:'note'
      },
      {
        text:"After a permission has been changed, press the {pink|Update Button} at the top of the list next to the {pink|Add Button}. Once the page reloads, the new changes will take effect.",
        variant:'tip'
      },
      {
        text:"If you are unsure of what a **permission** does or affects, you can hover over the button for a quick description and its related pages.",
        variant:'tip'
      }
    ],
  },
];

// User-side (public-facing) pages. Same shape as the admin entries, so the
// same inline markup works: **bold**, *italic*, {teal|text}, {green|text}, etc.
// Unlike the admin list, these pages are not pulled from getPage() because
// they are not admin dashboard pages, so name and description are written here.
export const userPageList: AdminPageInfo[] = [
  {
    pageName: "Home",
    pageDescription: "The landing page visitors see first",
    permissionNeeded: "None",
    pageInstructions: [

    ],
  },
    {
    pageName: "About|Board",
    pageDescription: "MSSCC Officers and Directors",
    permissionNeeded: "None",
    pageInstructions: [

    ],
  },
  {
    pageName: "Membership",
    pageDescription: "Information about becoming a member",
    permissionNeeded: "None",
    pageInstructions: [

    ],
  },
  {
    pageName: "Support",
    pageDescription: "Donation options for supporters",
    permissionNeeded: "None",
    pageInstructions: [

    ],
  },
  {
    pageName: "Program|Events",
    pageDescription: "MSSCC programs and upcoming events",
    permissionNeeded: "None",
    pageInstructions: [

    ],
  },
  {
    pageName: "Partners",
    pageDescription: "Partners, donors, and sponsors",
    permissionNeeded: "None",
    pageInstructions: [

    ],
  },
];
