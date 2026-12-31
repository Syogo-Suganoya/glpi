/**
 * ---------------------------------------------------------------------
 *
 * GLPI - Gestionnaire Libre de Parc Informatique
 *
 * http://glpi-project.org
 *
 * @copyright 2015-2026 Teclib' and contributors.
 * @licence   https://www.gnu.org/licenses/gpl-3.0.html
 *
 * ---------------------------------------------------------------------
 *
 * LICENSE
 *
 * This file is part of GLPI.
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 * ---------------------------------------------------------------------
 */

import { expect, test } from '../../fixtures/glpi_fixture';
import { GlpiPage } from '../../pages/GlpiPage';
import { Profiles } from '../../utils/Profiles';

// Values of the `smtp_mode` configuration, see the `MAIL_*` PHP constants.
const MAIL_MAIL = '0'; // Value set by the installer.
const MAIL_SMTP = '1';

test.describe('Email notifications configuration', () => {
    // This configuration is global to the whole application, thus the values set
    // by the installer must be restored whatever happened during the test.
    test.afterEach(async ({ profile, general_config }) => {
        await profile.set(Profiles.SuperAdmin);
        await general_config.set({
            'use_notifications': '0',
            'notifications_mailing': '0',
            'smtp_mode': MAIL_MAIL,
            'smtp_host': '',
        });
    });

    test('Can only send a test email when there are no unsaved changes', async ({
        page,
        profile,
        general_config,
    }) => {
        await profile.set(Profiles.SuperAdmin);
        await general_config.set({
            'use_notifications': '1',
            'notifications_mailing': '1',
            'smtp_mode': MAIL_SMTP,
            'smtp_host': 'saved.example.com',
        });

        const glpi_page = new GlpiPage(page);
        const smtp_host = glpi_page.getTextbox('SMTP host');
        const test_button = glpi_page.getButton('Send a test email to the administrator');

        await page.goto('/front/notificationmailingsetting.form.php');
        await expect(smtp_host).toHaveValue('saved.example.com');
        await expect(test_button).toBeEnabled();

        // Text field, changed then set back to its saved value
        await smtp_host.fill('unsaved.example.com');
        await expect(test_button).toBeDisabled();
        await smtp_host.fill('saved.example.com');
        await expect(test_button).toBeEnabled();

        // Dropdown
        const certificate = glpi_page.getDropdownByLabel('Check certificate');
        await glpi_page.doSetDropdownValue(certificate, 'No');
        await expect(test_button).toBeDisabled();
        await glpi_page.doSetDropdownValue(certificate, 'Yes');
        await expect(test_button).toBeEnabled();

        // Once saved, the new configuration can be tested
        await smtp_host.fill('new.example.com');
        await expect(test_button).toBeDisabled();
        await page.getByRole('button', { name: 'Save' }).click();
        await expect(smtp_host).toHaveValue('new.example.com');
        await expect(test_button).toBeEnabled();
    });
});
