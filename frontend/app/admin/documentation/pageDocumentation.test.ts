import { adminPageList, canViewPage } from './pageDocumentation';

describe('admin financial import help', () => {
  // The help page filters by permission key; both workflows must be present
  // under Finances for non-executive financial admins.
  const finances = adminPageList.find((page) => page.pageName === 'Finances');
  const instructions = finances?.pageInstructions
    .map((instruction) => typeof instruction === 'string' ? instruction : instruction.text)
    .join(' ') ?? '';

  it('explains membership entry and the shared CSV workflow', () => {
    expect(finances).toBeDefined();
    expect(instructions).toContain('name, membership type, and status');
    expect(instructions).toContain('when you know the amount was zero');
    expect(instructions).toContain('Keep the columns in order');
    expect(instructions).toContain('**500 records**');
    expect(instructions).toContain('Previewing does not save anything');
    expect(instructions).toContain('retry with the same unchanged file');
  });

  it('offers a simple donation example instead of an exhaustive format reference', () => {
    expect(finances).toBeDefined();
    expect(instructions).toContain('**25.00** in **amount**');
    expect(instructions).toContain('**12/08/2026** in **donation_date**');
    expect(instructions).toContain('Leave off the dollar sign');
    expect(instructions).toContain('check the original record');
    expect(instructions).not.toContain('99999999.99');
    expect(instructions).not.toContain('Team setup');
  });
});

describe('admin finance table help', () => {
  const finances = adminPageList.find((page) => page.pageName === 'Finances');
  const instructions = finances?.pageInstructions
    .map((instruction) => typeof instruction === 'string' ? instruction : instruction.text)
    .join(' ') ?? '';

  it('covers both tables, search, sorting, pagination, and record details', () => {
    expect(instructions).toContain('**Membership table**');
    expect(instructions).toContain('**Donation table**');
    expect(instructions).toContain('name, email, or phone');
    expect(instructions).toContain('Search donations');
    expect(instructions).toContain('column heading');
    expect(instructions).toContain('change pages');
    expect(instructions).toContain('membership dates, and payment details');
    expect(instructions).toContain('message, and payment details');
  });

  it('explains export scope and safe manual entry', () => {
    expect(instructions).toContain('**CSV** or **XLSX**');
    expect(instructions).toContain('across all table pages');
    expect(instructions).toContain('**100 matches**');
    expect(instructions).toContain('template instead of an exported file');
    expect(instructions).toContain('does not charge anyone');
    expect(instructions).toContain('before treating it as a current membership');
    expect(instructions).toContain('Their name and address won’t be kept');
  });

  it('uses notes, tips, and warnings to highlight practical guidance', () => {
    const variants = finances?.pageInstructions
      .filter((instruction) => typeof instruction !== 'string')
      .map((instruction) => instruction.variant);

    expect(variants).toEqual(expect.arrayContaining(['note', 'tip', 'warning']));
  });

  it('keeps both workflows visible to financial admins and executives only', () => {
    expect(finances).toBeDefined();
    if (!finances) throw new Error('Finances documentation is missing.');

    expect(canViewPage(finances, {
      isExecutive: false, permissionData: { Finances: true },
    })).toBe(true);
    expect(canViewPage(finances, {
      isExecutive: true, permissionData: {},
    })).toBe(true);
    expect(canViewPage(finances, {
      isExecutive: false, permissionData: {},
    })).toBe(false);
  });
});