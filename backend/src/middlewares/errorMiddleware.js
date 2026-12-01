export function notFound(req, res, next) {
  res.status(404).json({ message: "Rota não encontrada" });
}

export function errorHandler(error, req, res, next) {
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ message: status === 500 ? "Erro interno do servidor" : error.message });
}
