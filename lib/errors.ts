import { ApiError } from "@/lib/api";

export function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    switch (err.status) {
      case 400:
        return err.message || "Datos inválidos. Revisa el formulario.";
      case 401:
        return "Se requiere iniciar sesión";
      case 403:
        return "No tienes permisos para esta acción";
      case 404:
        return "Recurso no encontrado";
      case 409:
        return err.message || "El registro ya existe";
      case 422:
        return err.message || "Datos no procesables";
      case 500:
        return "Error interno del servidor. Intenta más tarde.";
      case 503:
        return "Servicio no disponible. Intenta más tarde.";
      default:
        return err.message || fallback;
    }
  }
  if (err instanceof Error) {
    return err.message || fallback;
  }
  return fallback;
}