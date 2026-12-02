// Quita los acentos pero deja la Ñ
function normalizar(texto) {
  return String(texto)
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/Ñ/g, 'Ñ')
    .replace(/[̀-ͯ]/g, '');
}

module.exports = normalizar;
