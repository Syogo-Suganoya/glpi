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

test('Can switch between the tabs of the saved searches panel', async ({ page, profile }) => {
    await profile.set(Profiles.SuperAdmin);
    await page.goto('/front/computer.php');

    const glpi_page = new GlpiPage(page);
    const others_tab = glpi_page.getTab('Others');
    const message = page.getByText('You have not recorded any saved searches yet').filter({ visible: true });

    await glpi_page.getButton('Show saved searches').click();
    await expect(glpi_page.getTab('Computer')).toHaveAttribute('aria-selected', 'true');
    await expect(message).toBeVisible();

    // The content of a tab is not a full page, it must not be opened in a new browser tab
    await expect(others_tab).not.toHaveAttribute('href');
    await others_tab.click({ button: 'middle' });
    await expect(others_tab).toHaveAttribute('aria-selected', 'false');

    const response = page.waitForResponse((response) =>
        response.url().includes('/ajax/savedsearch.php?action=display_mine&inverse=true')
    );
    await others_tab.click();
    expect((await response).ok()).toBe(true);
    await expect(others_tab).toHaveAttribute('aria-selected', 'true');
    await expect(message).toBeVisible();

    expect(page.context().pages()).toHaveLength(1);
});
