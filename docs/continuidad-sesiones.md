# Continuidad entre sesiones (nov-2026)

- **Claude 1** trabaja exclusivamente en **MANIFESTO ART**.
- **Claude 2** trabaja exclusivamente en **LANDING MANIFESTO** (este repositorio).
- Ninguna sesión edita el directorio de la otra mediante rutas absolutas sin autorización expresa.
- Si deben trabajar a la vez sobre el MISMO repositorio: un `git worktree` independiente por sesión.
- Origen: durante Crucifixion V1.4.1 dos sesiones escribieron en este árbol a la vez (p. ej. `Crucifixion.module.css`, `FlowAnchor.tsx`). Nada se perdió; se consolidó en `checkpoint/crucifixion-v141-wip`.
- Estado: título monumental con variantes `?titulo=a|b` (propuesta, sin elegir; el original es el predeterminado). Ver `docs/crucifixion-v14.md`.
