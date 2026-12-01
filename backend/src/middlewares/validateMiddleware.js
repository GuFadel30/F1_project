export function validateBody(fields) {
  return (req, res, next) => {
    for (const [field, rules] of Object.entries(fields)) {
      const value = req.body[field];
      if (rules.required && (value === undefined || value === null || String(value).trim() === "")) {
        return res.status(400).json({ message: `O campo ${field} é obrigatório` });
      }
      if (rules.email && typeof value === "string" && !/^\S+@\S+\.\S+$/.test(value)) {
        return res.status(400).json({ message: "Informe um e-mail válido" });
      }
      if (rules.minLength && typeof value === "string" && value.length < rules.minLength) {
        return res.status(400).json({ message: `O campo ${field} deve ter pelo menos ${rules.minLength} caracteres` });
      }
    }
    next();
  };
}
