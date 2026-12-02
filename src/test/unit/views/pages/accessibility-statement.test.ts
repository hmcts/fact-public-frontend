import { describe, expect, test } from '@jest/globals';

import { env, escapeHtml } from '../helpers/nunjucksEnv';

describe('AccessibilityStatement View', () => {
  const i18n = require('../../../../main/locales/en/accessibilityStatement.json');
  const welshI18n = require('../../../../main/locales/cy/accessibilityStatement.json');

  test('renders the accessibility statement page with correct English content', () => {
    const html = env.render('accessibility-statement.njk', i18n);

    // Check page title
    expect(html).toContain(i18n.title);

    // Check H1
    expect(html).toContain('<h1 class="govuk-heading-xl">');
    expect(html).toContain(i18n.h1);

    // Check some paragraphs
    expect(html).toContain(i18n.p2);
    expect(html).toContain(i18n.p3);

    // Check bullets
    i18n.bullets.forEach((bullet: string) => {
      expect(html).toContain(escapeHtml(bullet));
    });

    // Check Accessibility details
    expect(html).toContain(i18n.accessibility_details.heading);
    expect(html).toContain(i18n.accessibility_details.intro.p1);
    expect(html).toContain(i18n.accessibility_details.intro.p2);

    // Check non-accessible content
    expect(html).toContain(i18n.non_accessible_content.intro);
    for (const bullet of i18n.non_accessible_content.bullets) {
      expect(html).toContain(escapeHtml(bullet));
    }

    // Check feedback and statement preparation
    expect(html).toContain(i18n.p6);
    expect(html).toContain(i18n.p15);
    expect(html).toContain(i18n.p16);

    // Check H2s
    expect(html).toContain(i18n.h3);
    expect(html).toContain(i18n.non_accessible_content.heading);
    expect(html).toContain(i18n.h5);
    expect(html).toContain(i18n.h6);
    expect(html).toContain(i18n.h7);
    expect(html).toContain(i18n.h8);

    // Check H3s
    expect(html).toContain(i18n.non_accessible_content.sub_heading);
    expect(html).toContain(i18n.h14);
    expect(html).toContain(i18n.h9);

    expect(html).not.toContain('<h4');

    // Check links
    expect(html).toContain('href="http://www.find-court-tribunal.service.gov.uk"');
    expect(html).toContain('href="https://mcmw.abilitynet.org.uk/"');
    expect(html).toContain('href="mailto:hmctsfinderfeedback@justice.gov.uk"');
    expect(html).toContain('href="https://www.equalityadvisoryservice.com/"');
  });

  test('renders the accessibility statement page with correct Welsh content', () => {
    const html = env.render('accessibility-statement.njk', welshI18n);

    // Check page title
    expect(html).toContain(welshI18n.title);

    // Check H1
    expect(html).toContain('<h1 class="govuk-heading-xl">');
    expect(html).toContain(welshI18n.h1);

    // Check some paragraphs
    expect(html).toContain(escapeHtml(welshI18n.p2));
    expect(html).toContain(welshI18n.p3);

    // Check bullets
    welshI18n.bullets.forEach((bullet: string) => {
      expect(html).toContain(escapeHtml(bullet));
    });

    // Check Accessibility details
    expect(html).toContain(escapeHtml(welshI18n.accessibility_details.heading));
    expect(html).toContain(escapeHtml(welshI18n.accessibility_details.intro.p1));
    expect(html).toContain(escapeHtml(welshI18n.accessibility_details.intro.p2));

    // Check non-accessible content
    expect(html).toContain(escapeHtml(welshI18n.non_accessible_content.intro));
    for (const bullet of welshI18n.non_accessible_content.bullets) {
      expect(html).toContain(escapeHtml(bullet));
    }

    // Check feedback and statement preparation
    expect(html).toContain(escapeHtml(welshI18n.p6));
    expect(html).toContain(escapeHtml(welshI18n.p15));
    expect(html).toContain(welshI18n.p16);

    // Check H2s
    expect(html).toContain(escapeHtml(welshI18n.h3));
    expect(html).toContain(escapeHtml(welshI18n.non_accessible_content.heading));
    expect(html).toContain(escapeHtml(welshI18n.h5));
    expect(html).toContain(escapeHtml(welshI18n.h6));
    expect(html).toContain(escapeHtml(welshI18n.h7));
    expect(html).toContain(escapeHtml(welshI18n.h8));

    // Check H3s
    expect(html).toContain(escapeHtml(welshI18n.non_accessible_content.sub_heading));
    expect(html).toContain(escapeHtml(welshI18n.h14));
    expect(html).toContain(escapeHtml(welshI18n.h9));

    expect(html).not.toContain('<h4');
  });
});
