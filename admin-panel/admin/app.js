const files = ['app-content.json', 'club-content.json', 'more-content.json'];
const state = { currentFile: files[0], documents: {} };

const loginView = document.querySelector('#login-view');
const appView = document.querySelector('#app-view');
const loginError = document.querySelector('#login-error');
const editor = document.querySelector('#editor');
const message = document.querySelector('#message');
const fileStatus = document.querySelector('#file-status');
const saveButton = document.querySelector('#save');
const reloadButton = document.querySelector('#reload');
const logoutButton = document.querySelector('#logout');
const commitMessage = document.querySelector('#commit-message');

function setMessage(text = '', type = '') {
  message.textContent = text;
  message.className = `message ${type}`.trim();
}

function setBusy(isBusy) {
  saveButton.disabled = isBusy;
  reloadButton.disabled = isBusy;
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

function setEditorFromState() {
  const documentState = state.documents[state.currentFile];
  editor.value = documentState?.text ?? '';
  fileStatus.textContent = documentState ? `Último commit: ${documentState.sha.slice(0, 7)}` : 'Sin cargar';
  fileStatus.className = 'status';
  document.querySelectorAll('.file-tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.file === state.currentFile));
  setMessage('');
}

async function loadFile(file) {
  const payload = await request(`/api/content/${encodeURIComponent(file)}`);
  state.documents[file] = { text: JSON.stringify(payload.data, null, 2), sha: payload.sha };
}

async function loadAll() {
  setBusy(true);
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

async function saveCurrent() {
  let parsed;
  try {
    parsed = JSON.parse(editor.value);
  } catch (error) {
    fileStatus.textContent = 'JSON no válido';
    fileStatus.className = 'status error';
    setMessage(`No se puede publicar: ${error.message}`, 'error');
    return;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    setMessage('El contenido debe ser un objeto JSON.', 'error');
    return;
  }

  setBusy(true);
  setMessage('Validando y publicando…');
  try {
    const payload = await request(`/api/content/${encodeURIComponent(state.currentFile)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sha: state.documents[state.currentFile].sha,
        content: `${JSON.stringify(parsed, null, 2)}\n`,
        message: commitMessage.value.trim() || `Actualización de ${state.currentFile}`,
      }),
    });
    state.documents[state.currentFile] = { text: `${JSON.stringify(parsed, null, 2)}\n`, sha: payload.sha };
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
