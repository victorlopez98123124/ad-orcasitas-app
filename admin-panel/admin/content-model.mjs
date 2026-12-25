export function getAt(root, path) {
  return path.reduce((value, part) => value?.[part], root);
}

export function updateAt(root, path, value) {
  if (!path.length) return value;
  const parent = getAt(root, path.slice(0, -1));
  if (!parent || typeof parent !== 'object') throw new Error(`Ruta no válida: ${path.join('.')}`);
  parent[path[path.length - 1]] = value;
  return root;
}

export function emptyForArray(key) {
  if (key === 'sections') return { key: 'nueva-seccion', label: 'Nueva sección', icon: 'document-text-outline', title: '', intro: '', paragraphs: [], highlight: '', sponsors: [], media: [], actions: [] };
  if (key === 'sponsors') return { id: 'nuevo-patrocinador', name: '', logoUrl: '', linkUrl: '', linkLabel: '', description: '', benefits: [] };
  if (key === 'media') return { id: 'nueva-imagen', url: '', caption: '' };
  if (key === 'actions') return { id: 'nuevo-enlace', label: '', url: '', icon: 'open-outline' };
  if (key === 'items') return { id: 'nueva-noticia', title: '', summary: '', body: [], publishedAt: '', imageUrl: '', linkUrl: '', linkLabel: '' };
  return '';
}

export function addArrayItem(root, path, key) {
  const list = getAt(root, path);
  if (!Array.isArray(list)) throw new Error(`La ruta no es una lista: ${path.join('.')}`);
  const item = emptyForArray(key);
  list.push(item);
  return item;
}

export function removeArrayItem(root, path, index) {
  const list = getAt(root, path);
  if (!Array.isArray(list)) throw new Error(`La ruta no es una lista: ${path.join('.')}`);
  if (!Number.isInteger(index) || index < 0 || index >= list.length) throw new Error(`Índice no válido: ${index}`);
  return list.splice(index, 1)[0];
}
