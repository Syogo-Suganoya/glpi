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

import { test, expect } from '../../fixtures/glpi_fixture';
import { Profiles } from '../../utils/Profiles';
import { getWorkerEntityId } from '../../utils/WorkerEntities';

test('Dissociating a network name from its item stays on the network name form', async ({ page, profile, api }) => {
    await profile.set(Profiles.SuperAdmin);
    const computer_id = await api.createItem('Computer', {
        name: 'Computer with a network name',
        entities_id: getWorkerEntityId(),
    });
    const networkport_id = await api.createItem('NetworkPort', {
        name: 'eth0',
        itemtype: 'Computer',
        items_id: computer_id,
        entities_id: getWorkerEntityId(),
        instantiation_type: 'NetworkPortEthernet',
    });
    const networkname_id = await api.createItem('NetworkName', {
        name: 'dissociated-name',
        itemtype: 'NetworkPort',
        items_id: networkport_id,
        entities_id: getWorkerEntityId(),
    });

    await page.goto(`/front/networkname.form.php?id=${networkname_id}`);
    await page.getByRole('button', { name: 'Dissociate' }).click();

    await expect(page).toHaveURL(new RegExp(`/front/networkname\\.form\\.php\\?id=${networkname_id}$`));
    await expect(page.getByRole('button', { name: 'Dissociate' })).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('dissociated-name');
});
