<?php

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

namespace tests\units\Glpi\Controller\Knowbase;

use Computer;
use Entity;
use Glpi\Controller\Knowbase\LinkItemController;
use Glpi\Exception\Http\BadRequestHttpException;
use Glpi\Tests\DbTestCase;
use KnowbaseItem;
use KnowbaseItem_Item;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

class LinkItemControllerTest extends DbTestCase
{
    private function callController(int $id, string $itemtype, int $items_id): JsonResponse
    {
        $request = Request::create(
            '/Knowbase/' . $id . '/LinkItem',
            'POST',
            server: ['CONTENT_TYPE' => 'application/json'],
            content: json_encode(['itemtype' => $itemtype, 'items_id' => $items_id]),
        );
        return (new LinkItemController())->__invoke($id, $request);
    }

    private function makeArticle(): int
    {
        return $this->createItem(KnowbaseItem::class, [
            'name'   => 'Link item ' . $this->getUniqueString(),
            'answer' => '<p>x</p>',
        ])->getID();
    }

    public function testLinkRootEntity(): void
    {
        $this->login();
        $this->setEntity('Root entity', true);
        $id = $this->makeArticle();

        $response = $this->callController($id, Entity::class, 0);

        $this->assertSame(200, $response->getStatusCode());
        $this->assertSame(1, countElementsInTable(KnowbaseItem_Item::getTable(), [
            'knowbaseitems_id' => $id,
            'itemtype'         => Entity::class,
            'items_id'         => 0,
        ]));
        $body = json_decode((string) $response->getContent(), true);
        $this->assertStringContainsString(
            htmlescape(Entity::getById(0)->getName()),
            $body['item']['html']
        );
    }

    public function testLinkItemWithoutIdIsRejected(): void
    {
        $this->login();
        $id = $this->makeArticle();

        // `0` is only a valid ID for the root entity
        $this->expectException(BadRequestHttpException::class);
        $this->callController($id, Computer::class, 0);
    }
}
