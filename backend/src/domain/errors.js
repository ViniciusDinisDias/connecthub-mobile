// anotação: erros "do sistema". cada tipo de erro já carrega o código HTTP certo.
// assim, em qualquer lugar do código é só dar "throw new NotFoundError()" e o server.js
// transforma isso numa resposta { error: "..." } com o status certo. não precisa ficar repetindo res.status(404).

// anotação: classe base. "extends Error" = herança, ela continua sendo um Error normal do JS,
// mas ganha o status (código HTTP) e os details (quais campos deram errado).
export class AppError extends Error {
  constructor(message, status = 500, details) { super(message); this.status = status; this.details = details; }
}
// anotação: 400 Bad Request -> dados inválidos (ex.: e-mail sem @). "d" são os detalhes por campo.
export class ValidationError extends AppError { constructor(m, d) { super(m, 400, d); } }
// anotação: 401 Unauthorized -> não está logado (ou o token venceu)
export class UnauthorizedError extends AppError { constructor(m = 'Faça login para continuar.') { super(m, 401); } }
// anotação: 403 Forbidden -> está logado, mas não pode fazer aquilo (ex.: editar projeto dos outros)
export class ForbiddenError extends AppError { constructor(m = 'Você não tem permissão para isso.') { super(m, 403); } }
// anotação: 404 Not Found -> não existe
export class NotFoundError extends AppError { constructor(m = 'Não encontrado.') { super(m, 404); } }
// anotação: 409 Conflict -> conflito com algo que já existe (ex.: e-mail já cadastrado)
export class ConflictError extends AppError { constructor(m) { super(m, 409); } }
