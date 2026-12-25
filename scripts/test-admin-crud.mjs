import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { addArrayItem, removeArrayItem, updateAt } from '../admin-panel/admin/content-model.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (relativePath) => JSON.parse(readFileSync(join(root, relativePath), 'utf8'));
const fixture = readJson('tests/fixtures/content-crud-news.json');
const original = readJson('docs/more-content.json');
const working = structuredClone(original);
const originalSectionCount = working.sections.length;

const section = addArrayItem(working, ['sections'], 'sections');
const sectionIndex = working.sections.length - 1;
updateAt(working, ['sections', sectionIndex, 'key'], fixture.section.key);
updateAt(working, ['sections', sectionIndex, 'label'], fixture.section.label);
updateAt(working, ['sections', sectionIndex, 'icon'], fixture.section.icon);
updateAt(working, ['sections', sectionIndex, 'title'], fixture.section.title);
updateAt(working, ['sections', sectionIndex, 'intro'], fixture.section.intro);
updateAt(working, ['sections', sectionIndex, 'paragraphs', 0], fixture.section.paragraph);
assert.equal(section.key, 'noticias-prueba');
assert.equal(working.sections[sectionIndex].title, 'Noticias de ejemplo');
console.log('✓ Alta de sección de prueba');

updateAt(working, ['sections', sectionIndex, 'title'], 'Noticias de ejemplo editadas');
assert.equal(working.sections[sectionIndex].title, 'Noticias de ejemplo editadas');
console.log('✓ Modificación de un registro');

const sponsor = addArrayItem(working, ['sections', sectionIndex, 'sponsors'], 'sponsors');
const sponsorIndex = working.sections[sectionIndex].sponsors.length - 1;
updateAt(working, ['sections', sectionIndex, 'sponsors', sponsorIndex, 'id'], 'patrocinador-prueba');
updateAt(working, ['sections', sectionIndex, 'sponsors', sponsorIndex, 'name'], 'Patrocinador de prueba');
updateAt(working, ['sections', sectionIndex, 'sponsors', sponsorIndex, 'description'], 'Registro temporal para probar el formulario.');
assert.equal(sponsor.id, 'patrocinador-prueba');
const benefit = addArrayItem(working, ['sections', sectionIndex, 'sponsors', sponsorIndex, 'benefits'], 'benefits');
updateAt(working, ['sections', sectionIndex, 'sponsors', sponsorIndex, 'benefits', 0], 'Beneficio de prueba');
assert.equal(benefit, '');
console.log('✓ Alta y edición de patrocinador y beneficio');

const media = addArrayItem(working, ['sections', sectionIndex, 'media'], 'media');
const mediaIndex = working.sections[sectionIndex].media.length - 1;
updateAt(working, ['sections', sectionIndex, 'media', mediaIndex, 'id'], 'imagen-prueba');
updateAt(working, ['sections', sectionIndex, 'media', mediaIndex, 'url'], 'https://example.com/imagen-prueba.jpg');
updateAt(working, ['sections', sectionIndex, 'media', mediaIndex, 'caption'], 'Imagen temporal de prueba');
assert.equal(media.id, 'imagen-prueba');

const action = addArrayItem(working, ['sections', sectionIndex, 'actions'], 'actions');
const actionIndex = working.sections[sectionIndex].actions.length - 1;
updateAt(working, ['sections', sectionIndex, 'actions', actionIndex, 'id'], 'enlace-prueba');
updateAt(working, ['sections', sectionIndex, 'actions', actionIndex, 'label'], 'Abrir ejemplo');
updateAt(working, ['sections', sectionIndex, 'actions', actionIndex, 'url'], 'https://example.com');
assert.equal(action.id, 'enlace-prueba');
console.log('✓ Alta y edición de imagen y enlace');

removeArrayItem(working, ['sections', sectionIndex, 'sponsors', sponsorIndex, 'benefits'], 0);
removeArrayItem(working, ['sections', sectionIndex, 'sponsors'], sponsorIndex);
removeArrayItem(working, ['sections', sectionIndex, 'media'], mediaIndex);
removeArrayItem(working, ['sections', sectionIndex, 'actions'], actionIndex);
assert.equal(working.sections[sectionIndex].sponsors.length, 0);
assert.equal(working.sections[sectionIndex].media.length, 0);
assert.equal(working.sections[sectionIndex].actions.length, 0);
console.log('✓ Eliminación de beneficio, patrocinador, imagen y enlace');

removeArrayItem(working, ['sections'], sectionIndex);
assert.equal(working.sections.length, originalSectionCount);
assert.deepStrictEqual(working, original);
console.log('✓ Eliminación de sección y restauración del contenido original');
console.log('CRUD admin: todas las pruebas pasaron sin modificar docs/more-content.json.');
