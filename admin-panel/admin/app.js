import { addArrayItem, removeArrayItem, updateAt } from './content-model.mjs';

const files = ['app-content.json', 'club-content.json', 'more-content.json', 'news-content.json'];
const state = { currentFile: files[0], documents: {}, expandedSections: new Set() };
const fileDescriptions = {
  'app-content.json': 'Textos generales, navegación, competición, club, historia y contacto.',
  'club-content.json': 'Información compartida del club, contacto, dirección, web y redes sociales.',
  'more-content.json': 'Contenido de las secciones de Más, patrocinadores, imágenes y acciones.',
  'news-content.json': 'Noticias que aparecerán en la app, ordenadas por fecha de publicación.'
};

const labels = {
  brand: 'Marca', navigation: 'Navegación', competition: 'Competición', club: 'Club', contact: 'Contacto', history: 'Historia', more: 'Más', menu: 'Menú',
  upcoming: 'Próximos', standings: 'Clasificación', results: 'Resultados', calendar: 'Calendario', teams: 'Equipos', kicker: 'Texto destacado',
  sections: 'Secciones', sponsors: 'Patrocinadores', media: 'Imágenes', actions: 'Enlaces y acciones', paragraphs: 'Párrafos', benefits: 'Beneficios', social: 'Redes sociales', news: 'Noticias', items: 'Noticias', body: 'Cuerpo de la noticia',
  title: 'Título', shortName: 'Nombre corto', logoUrl: 'URL del escudo o logo', key: 'Identificador', id: 'Identificador', label: 'Nombre visible', icon: 'Icono', intro: 'Introducción', description: 'Descripción',
  copy: 'Texto', summary: 'Resumen', highlight: 'Destacado', name: 'Nombre', linkUrl: 'URL del enlace', linkLabel: 'Texto del enlace', caption: 'Pie de imagen', url: 'URL', publishedAt: 'Fecha de publicación', imageUrl: 'URL de imagen',
  clubName: 'Nombre del club', motto: 'Lema', historySummary: 'Resumen de historia', address: 'Dirección', mapQuery: 'Dirección para Maps', phone: 'Teléfono', email: 'Correo electrónico', website: 'Web oficial',
  eyebrow: 'Antetítulo', foundedYear: 'Año de fundación', historyTitle: 'Título de historia', historyCardTitle: 'Título de tarjeta', communityTitle: 'Título de comunidad', communityParagraphs: 'Textos de comunidad',
  recognitionLabel: 'Etiqueta de reconocimiento', recognitionText: 'Texto de reconocimiento', versus: 'Texto VS', nextMatch: 'Título de próximo partido', noUpcoming: 'Sin próximo partido', loading: 'Cargando', teamFallback: 'Equipo por defecto',
  selectTeam: 'Seleccionar equipo', pickerTitle: 'Título del selector', resultSummary: 'Resumen de resultados', previous: 'Anterior', next: 'Siguiente', noRound: 'Sin jornada', noResults: 'Sin resultados', noCalendar: 'Sin calendario', noTeams: 'Sin equipos',
  localLabel: 'Etiqueta local', awayLabel: 'Etiqueta visitante', round: 'Jornada', played: 'Resultados', upcomingLabel: 'Próximos partidos', refreshError: 'Error de actualización', cacheNotice: 'Aviso de caché', tableHeaders: 'Cabeceras de clasificación',
  socialInstagram: 'Texto de Instagram', socialFacebook: 'Texto de Facebook', socialYoutube: 'Texto de YouTube', websiteValue: 'Texto de web', socialTitle: 'Título de redes', unavailable: 'No disponible',
  openErrorTitle: 'Título de error al abrir', openErrorCopy: 'Texto de error al abrir', featureMark: 'Marca destacada', featureTitle: 'Título destacado', featureCopy: 'Texto destacado', nextTitle: 'Título siguiente', nextCopy: 'Texto siguiente',
  indexTitle: 'Título del índice', indexIntro: 'Introducción del índice', notFound: 'Sección no encontrada', back: 'Volver', defaultLinkLabel: 'Texto de enlace por defecto'
};

const stateFor = (file) => state.documents[file];
const labelFor = (key) => labels[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase());

const loginView = document.querySelector('#login-view');
const appView = document.querySelector('#app-view');
const loginError = document.querySelector('#login-error');
const editor = document.querySelector('#editor');
const visualForm = document.querySelector('#visual-form');
const applyJsonButton = document.querySelector('#apply-json');
const message = document.querySelector('#message');
const fileStatus = document.querySelector('#file-status');
const saveButton = document.querySelector('#save');
const reloadButton = document.querySelector('#reload');
const logoutButton = document.querySelector('#logout');
const commitMessage = document.querySelector('#commit-message');
const formFilter = document.querySelector('#form-filter');
const clearFilterButton = document.querySelector('#clear-filter');
const formResultsSummary = document.querySelector('#form-results-summary');
const formResultList = document.querySelector('#form-result-list');
const fileDescription = document.querySelector('#file-description');
const expandAllButton = document.querySelector('#expand-all');
const collapseAllButton = document.querySelector('#collapse-all');

function setMessage(text = '', type = '') {
  message.textContent = text;
  message.className = `message ${type}`.trim();
}

function setBusy(isBusy) {
  saveButton.disabled = isBusy;
  reloadButton.disabled = isBusy;
  applyJsonButton.disabled = isBusy;
  saveButton.textContent = isBusy ? 'Publicando…' : 'Validar y publicar';
}

async function request(url, options) {
  const response = await fetch(url, { ...options, headers: { Accept: 'application/json', ...(options?.headers ?? {}) } });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || `Error HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

function showLogin(errorText = '') {
  loginView.hidden = false;
  appView.hidden = true;
  loginError.hidden = !errorText;
  loginError.textContent = errorText;
}

function showApp(user) {
  loginView.hidden = true;
  appView.hidden = false;
  document.querySelector('#user-name').textContent = `@${user.login}`;
}

function inputType(key) {
  if (/publishedAt|date/i.test(key)) return 'date';
  if (/email/i.test(key)) return 'email';
  if (/phone|tel/i.test(key)) return 'tel';
  if (/url|website|logo|link/i.test(key)) return 'url';
  return 'text';
}

function isLongText(key) {
  return /copy|description|paragraph|intro|summary|highlight|text|motto/i.test(key);
}

function syncEditor() {
  const documentState = stateFor(state.currentFile);
  if (documentState) editor.value = `${JSON.stringify(documentState.data, null, 2)}\n`;
  applyFormFilter();
}

function sectionKey(kind, path) {
  return `${state.currentFile}:${kind}:${path.join('.')}`;
}

function setSectionExpanded(element, expanded) {
  const key = element.dataset.sectionKey;
  if (expanded) state.expandedSections.add(key);
  else state.expandedSections.delete(key);
  element.classList.toggle('is-collapsed', !expanded);
  const toggle = element.querySelector(':scope > legend .fieldset-toggle, :scope > .array-heading .array-toggle');
  if (toggle) {
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.title = expanded ? 'Minimizar sección' : 'Expandir sección';
    if (toggle.classList.contains('array-toggle')) toggle.textContent = expanded ? 'Minimizar' : 'Expandir';
  }
}

function setAllSectionsExpanded(expanded) {
  visualForm.querySelectorAll('.form-fieldset:not(.root-fieldset), .array-editor').forEach((section) => setSectionExpanded(section, expanded));
}

function searchLabel(group) {
  const parts = [group.querySelector('.form-label')?.textContent ?? 'Campo'];
  let ancestor = group.parentElement;
  while (ancestor && ancestor !== visualForm) {
    if (ancestor.matches('.form-fieldset:not(.root-fieldset)')) parts.push(ancestor.querySelector(':scope > legend .fieldset-toggle')?.textContent ?? 'Sección');
    if (ancestor.matches('.array-editor')) parts.push(ancestor.querySelector(':scope > .array-heading h3')?.textContent ?? 'Lista');
    ancestor = ancestor.parentElement;
  }
  return parts.reverse().join(' › ');
}

function expandAncestors(element) {
  let ancestor = element.parentElement;
  while (ancestor && ancestor !== visualForm) {
    if (ancestor.matches('.form-fieldset:not(.root-fieldset), .array-editor')) setSectionExpanded(ancestor, true);
    ancestor = ancestor.parentElement;
  }
}

function renderSearchResults(matches, query) {
  formResultList.replaceChildren();
  formResultList.hidden = !query || matches.length === 0;
  matches.forEach(({ group, label }) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'form-result';
    button.textContent = label;
    button.addEventListener('click', () => {
      formFilter.value = '';
      applyFormFilter();
      expandAncestors(group);
      group.scrollIntoView({ behavior: 'smooth', block: 'center' });
      group.querySelector('input, textarea')?.focus();
    });
    item.append(button);
    formResultList.append(item);
  });
}

function applyFormFilter() {
  const rawQuery = formFilter.value.trim();
  const query = rawQuery.toLocaleLowerCase();
  if (rawQuery.length === 1) {
    visualForm.querySelectorAll('.form-group').forEach((group) => { group.hidden = false; });
    formResultsSummary.textContent = 'Escribe al menos 2 letras para buscar.';
    renderSearchResults([], '');
    return;
  }
  let visible = 0;
  const searchMatches = [];
  visualForm.querySelectorAll('.form-group').forEach((group) => {
    const label = group.querySelector('.form-label')?.textContent ?? '';
    const field = group.querySelector('input, textarea');
    const value = field?.value ?? '';
    const matches = !query || `${label} ${value}`.toLocaleLowerCase().includes(query);
    group.hidden = !matches;
    if (matches) {
      visible += 1;
      searchMatches.push({ group, label: searchLabel(group) });
    }
  });
  formResultsSummary.textContent = query ? `${visible} campo${visible === 1 ? '' : 's'} encontrado${visible === 1 ? '' : 's'}.` : 'Puedes editar los campos directamente.';
  renderSearchResults(searchMatches, query);
}

function makeInput(key, value, path) {
  const wrapper = document.createElement('label');
  wrapper.className = 'form-group';
  const title = document.createElement('span');
  title.className = 'form-label';
  title.textContent = labelFor(key);
  const field = document.createElement(isLongText(key) ? 'textarea' : 'input');
  field.className = `form-input${isLongText(key) ? ' multiline' : ''}`;
  if (field.tagName === 'INPUT') field.type = inputType(key);
  field.value = value ?? '';
  field.addEventListener('input', () => {
    const documentState = stateFor(state.currentFile);
    if (documentState) {
      updateAt(documentState.data, path, field.value);
      syncEditor();
    }
  });
  wrapper.append(title, field);
  return wrapper;
}

function renderArray(parent, key, value, path) {
  const section = document.createElement('section');
  section.className = 'array-editor';
  section.dataset.sectionKey = sectionKey('array', path);
  section.classList.toggle('is-collapsed', !state.expandedSections.has(section.dataset.sectionKey));
  const heading = document.createElement('div');
  heading.className = 'array-heading';
  const title = document.createElement('h3');
  title.textContent = labelFor(key);
  const count = document.createElement('span');
  count.className = 'array-count';
  count.textContent = `${value.length} ${value.length === 1 ? 'elemento' : 'elementos'}`;
  const toggle = document.createElement('button');
  toggle.className = 'array-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', String(!section.classList.contains('is-collapsed')));
  toggle.title = section.classList.contains('is-collapsed') ? 'Expandir sección' : 'Minimizar sección';
  toggle.textContent = section.classList.contains('is-collapsed') ? 'Expandir' : 'Minimizar';
  toggle.addEventListener('click', () => setSectionExpanded(section, section.classList.contains('is-collapsed')));
  const add = document.createElement('button');
  add.className = 'add-item';
  add.type = 'button';
  add.textContent = '+ Añadir';
  add.addEventListener('click', () => {
    const documentState = stateFor(state.currentFile);
    addArrayItem(documentState.data, path, key);
    renderVisualForm();
    syncEditor();
  });
  const headingInfo = document.createElement('div');
  headingInfo.className = 'array-heading-info';
  headingInfo.append(title, count);
  const headingActions = document.createElement('div');
  headingActions.className = 'array-heading-actions';
  headingActions.append(toggle, add);
  heading.append(headingInfo, headingActions);
  section.append(heading);

  const items = document.createElement('div');
  items.className = 'array-items';
  if (!value.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-array';
    empty.textContent = 'Todavía no hay elementos.';
    items.append(empty);
  }
  value.forEach((item, index) => {
    const itemBox = document.createElement('article');
    itemBox.className = 'array-item';
    const remove = document.createElement('button');
    remove.className = 'remove-item';
    remove.type = 'button';
    remove.textContent = 'Eliminar';
    remove.addEventListener('click', () => {
      const documentState = stateFor(state.currentFile);
      removeArrayItem(documentState.data, path, index);
      renderVisualForm();
      syncEditor();
    });
    itemBox.append(remove);
    const itemLabel = item && typeof item === 'object' && !Array.isArray(item)
      ? item.name || item.title || item.label || item.id
      : undefined;
    renderNode(itemBox, item, [...path, index], itemLabel ? `${labelFor(key)} · ${itemLabel}` : `${labelFor(key)} ${index + 1}`);
    items.append(itemBox);
  });
  section.append(items);
  parent.append(section);
}

function renderNode(parent, value, path, key) {
  if (Array.isArray(value)) return renderArray(parent, key, value, path);
  if (value && typeof value === 'object') {
    const fieldset = document.createElement('fieldset');
    fieldset.className = `form-fieldset${path.length === 0 ? ' root-fieldset' : ''}`;
    if (path.length > 0) {
      fieldset.dataset.sectionKey = sectionKey('fieldset', path);
      fieldset.classList.toggle('is-collapsed', !state.expandedSections.has(fieldset.dataset.sectionKey));
    }
    const legend = document.createElement('legend');
    if (path.length > 0) {
      const toggle = document.createElement('button');
      toggle.className = 'fieldset-toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', String(!fieldset.classList.contains('is-collapsed')));
      toggle.title = fieldset.classList.contains('is-collapsed') ? 'Expandir sección' : 'Minimizar sección';
      toggle.textContent = labelFor(key);
      toggle.addEventListener('click', () => setSectionExpanded(fieldset, fieldset.classList.contains('is-collapsed')));
      legend.append(toggle);
    } else {
      legend.textContent = labelFor(key);
    }
    fieldset.append(legend);
    Object.entries(value).forEach(([childKey, childValue]) => renderNode(fieldset, childValue, [...path, childKey], childKey));
    parent.append(fieldset);
    return;
  }
  parent.append(makeInput(key, value, path));
}

function renderVisualForm() {
  visualForm.replaceChildren();
  const documentState = stateFor(state.currentFile);
  if (documentState) renderNode(visualForm, documentState.data, [], state.currentFile.replace('.json', ''));
  applyFormFilter();
}

function setEditorFromState() {
  const documentState = stateFor(state.currentFile);
  editor.value = documentState ? `${JSON.stringify(documentState.data, null, 2)}\n` : '';
  fileStatus.textContent = documentState ? `Último commit: ${documentState.sha.slice(0, 7)}` : 'Sin cargar';
  fileStatus.className = 'status';
  fileDescription.textContent = fileDescriptions[state.currentFile] || '';
  document.querySelectorAll('.file-tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.file === state.currentFile));
  renderVisualForm();
  setMessage('');
}

async function loadFile(file) {
  const payload = await request(`/api/content/${encodeURIComponent(file)}`);
  state.documents[file] = { data: payload.data, sha: payload.sha };
}

async function loadAll() {
  setBusy(true);
  state.expandedSections.clear();
  formFilter.value = '';
  setMessage('Cargando contenido…');
  try {
    await Promise.all(files.map(loadFile));
    setEditorFromState();
    setMessage('Contenido cargado.', 'success');
  } catch (error) {
    if (error.status === 401) return showLogin('La sesión ha caducado. Vuelve a iniciar sesión.');
    setMessage(error.message, 'error');
  } finally {
    setBusy(false);
  }
}

function applyAdvancedJson() {
  let parsed;
  try {
    parsed = JSON.parse(editor.value);
  } catch (error) {
    setMessage(`No se puede aplicar: ${error.message}`, 'error');
    return;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    setMessage('El contenido debe ser un objeto JSON.', 'error');
    return;
  }
  stateFor(state.currentFile).data = parsed;
  renderVisualForm();
  syncEditor();
  setMessage('JSON aplicado al formulario. Revisa el contenido antes de publicar.', 'success');
}

async function saveCurrent() {
  const documentState = stateFor(state.currentFile);
  if (!documentState) return setMessage('Carga el contenido antes de publicar.', 'error');
  setBusy(true);
  setMessage('Validando y publicando…');
  try {
    const payload = await request(`/api/content/${encodeURIComponent(state.currentFile)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sha: documentState.sha,
        content: `${JSON.stringify(documentState.data, null, 2)}\n`,
        message: commitMessage.value.trim() || `Actualización de ${state.currentFile}`,
      }),
    });
    documentState.sha = payload.sha;
    setEditorFromState();
    setMessage('Publicado correctamente. GitHub Pages actualizará el contenido tras su despliegue.', 'success');
  } catch (error) {
    if (error.status === 401) return showLogin('La sesión ha caducado.');
    if (error.status === 409) setMessage('El archivo cambió desde la última carga. Recarga antes de guardar para evitar sobrescribir cambios.', 'error');
    else setMessage(error.message, 'error');
  } finally {
    setBusy(false);
  }
}

document.querySelectorAll('.file-tab').forEach((tab) => tab.addEventListener('click', () => {
  state.currentFile = tab.dataset.file;
  setEditorFromState();
}));
saveButton.addEventListener('click', saveCurrent);
reloadButton.addEventListener('click', loadAll);
applyJsonButton.addEventListener('click', applyAdvancedJson);
formFilter.addEventListener('input', applyFormFilter);
clearFilterButton.addEventListener('click', () => {
  formFilter.value = '';
  applyFormFilter();
  formFilter.focus();
});
expandAllButton.addEventListener('click', () => setAllSectionsExpanded(true));
collapseAllButton.addEventListener('click', () => setAllSectionsExpanded(false));
logoutButton.addEventListener('click', async () => {
  await fetch('/auth/logout', { method: 'POST' });
  showLogin();
});

(async function start() {
  try {
    const payload = await request('/api/me');
    showApp(payload.user);
    await loadAll();
  } catch (error) {
    if (error.status === 401) showLogin();
    else showLogin(error.message);
  }
})();
