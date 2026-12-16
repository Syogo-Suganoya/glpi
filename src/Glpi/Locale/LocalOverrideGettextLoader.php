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

namespace Glpi\Locale;

use Laminas\I18n\Translator\Loader\FileLoaderInterface;
use Laminas\I18n\Translator\Loader\Gettext;
use Laminas\I18n\Translator\TextDomain;

/**
 * Gettext loader used for the local overrides of the translations (files in `GLPI_LOCAL_I18N_DIR`).
 *
 * The plural rule of an override file is ignored, as the plural rule of the original translation file
 * must be used. Without this, the override file is ignored when its plural rule does not match the one
 * of the original translation file, as the translator refuses to merge them.
 */
final class LocalOverrideGettextLoader implements FileLoaderInterface
{
    /**
     * @param string $locale
     * @param string $filename
     *
     * @return TextDomain<array-key, mixed>
     */
    public function load($locale, $filename)
    {
        // Only the messages are kept, the plural rule is dropped.
        return new TextDomain((new Gettext())->load($locale, $filename)->getArrayCopy());
    }
}
