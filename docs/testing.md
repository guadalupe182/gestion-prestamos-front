# Estructura de Pruebas (Frontend)

Este proyecto no incluye aún un runner de tests. Se sugiere usar **Jest + React Testing Library** (requiere aprobación para instalar).

## Estructura propuesta

```
__tests__/
  components/
    Navbar.test.tsx
    StatCard.test.tsx
  pages/
    login.test.tsx
    clientes.test.tsx
    prestamos.test.tsx
    pagos.test.tsx
  lib/
    api.test.ts
    errors.test.ts
```

## Ejemplos de pruebas

### `lib/errors.test.ts`
```ts
import { getErrorMessage } from "@/lib/errors";
import { ApiError } from "@/lib/api";

test("mapea 401 a mensaje de sesión", () => {
  const err = new ApiError(401, "Unauthorized");
  expect(getErrorMessage(err, "fallback")).toBe("Se requiere iniciar sesión");
});
```

### `pages/login.test.tsx`
```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import LoginPage from "@/app/login/page";

test("alterna entre login y registro", () => {
  render(<LoginPage />);
  expect(screen.getByText("Ingresar al Sistema")).toBeInTheDocument();
  fireEvent.click(screen.getByText("Regístrate aquí"));
  expect(screen.getByText("Crear Cuenta")).toBeInTheDocument();
});
```

### `components/StatCard.test.tsx`
```tsx
import { render, screen } from "@testing-library/react";
import StatCard from "@/components/StatCard";

test("renderiza título y valor", () => {
  render(<StatCard title="Total" value="$ 100" />);
  expect(screen.getByText("Total")).toBeInTheDocument();
  expect(screen.getByText("$ 100")).toBeInTheDocument();
});
```

## Notas
- No se instalaron librerías nuevas (requiere aprobación).
- Los tests deben mockear `fetch` y `localStorage`.
- Prioridad: formularios, guards de sesión y manejo de errores.