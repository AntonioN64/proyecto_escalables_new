function leerPaginacion(query) {
  const pagina = Math.max(parseInt(query.pagina) || 1, 1);
  const limite = Math.min(Math.max(parseInt(query.limite) || 20, 1), 50);
  const saltar = (pagina - 1) * limite;
  return { pagina, limite, saltar };
}

module.exports = leerPaginacion;
