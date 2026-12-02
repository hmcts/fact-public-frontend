import { expect } from '@playwright/test';

import welshI18n from '../../../../main/locales/cy/accessibilityStatement.json';
import englishI18n from '../../../../main/locales/en/accessibilityStatement.json';
import { Base } from '../base';

export class AccessibilityPage extends Base {
  async goto(lng?: string): Promise<void> {
    if (lng) {
      await this.page.goto(`/accessibility-statement?lng=${lng}`);
    } else {
      await this.page.goto('/accessibility-statement');
    }
  }

  async expectLanguageLinkToContainText(language: string): Promise<void> {
    await expect(this.languageLink).toContainText(language);
  }

  async expectHeadingToContainText(text: string): Promise<void> {
    await expect(this.heading).toContainText(text);
  }

  async expectMainContentToBePopulated(): Promise<void> {
    const html = this.page.locator('html');
    await expect(html).toHaveAttribute('lang', /^(en|cy)$/);
    const i18n = (await html.getAttribute('lang')) === 'cy' ? welshI18n : englishI18n;

    await expect(this.mainContent.locator('h2')).toHaveText([
      i18n.accessibility_details.heading,
      i18n.h3,
      i18n.non_accessible_content.heading,
      i18n.h5,
      i18n.h6,
      i18n.h7,
      i18n.h8,
    ]);
    await expect(this.mainContent.locator('h3')).toHaveText([
      i18n.non_accessible_content.sub_heading,
      i18n.h14,
      i18n.h9,
    ]);
    await expect(this.mainContent.locator('h4')).toHaveCount(0);
    await expect(this.mainContent.locator('p, li')).toContainText([
      i18n.accessibility_details.intro.p1,
      i18n.accessibility_details.intro.p2,
      i18n.p6,
      i18n.non_accessible_content.intro,
      ...i18n.non_accessible_content.bullets,
      i18n.p15,
      i18n.p16,
    ]);
  }
}
