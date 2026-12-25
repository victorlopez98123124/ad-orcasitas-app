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

const originalNews = readJson('docs/news-content.json');
const workingNews = structuredClone(originalNews);
const newsItem = addArrayItem(workingNews, ['items'], 'items');
const newsIndex = workingNews.items.length - 1;
updateAt(workingNews, ['items', newsIndex, 'id'], fixture.news.id);
updateAt(workingNews, ['items', newsIndex, 'title'], fixture.news.title);
updateAt(workingNews, ['items', newsIndex, 'summary'], fixture.news.summary);
updateAt(workingNews, ['items', newsIndex, 'publishedAt'], fixture.news.publishedAt);
updateAt(workingNews, ['items', newsIndex, 'imageUrl'], fixture.news.imageUrl);
updateAt(workingNews, ['items', newsIndex, 'linkUrl'], fixture.news.linkUrl);
updateAt(workingNews, ['items', newsIndex, 'linkLabel'], fixture.news.linkLabel);
addArrayItem(workingNews, ['items', newsIndex, 'body'], 'body');
updateAt(workingNews, ['items', newsIndex, 'body', 0], fixture.news.paragraph);
assert.equal(newsItem.id, 'noticia-prueba');
assert.equal(workingNews.items[newsIndex].body[0], fixture.news.paragraph);
console.log('✓ Alta de noticia con imagen, fecha, texto y enlace');

updateAt(workingNews, ['items', newsIndex, 'title'], 'Noticia de prueba editada');
assert.equal(workingNews.items[newsIndex].title, 'Noticia de prueba editada');
console.log('✓ Modificación de noticia');

removeArrayItem(workingNews, ['items', newsIndex, 'body'], 0);
removeArrayItem(workingNews, ['items'], newsIndex);
assert.deepStrictEqual(workingNews, originalNews);
console.log('✓ Eliminación de noticia y restauración del JSON original');
console.log('CRUD admin: todas las pruebas pasaron sin modificar docs/more-content.json ni docs/news-content.json.');
