"use client";

import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  Cliente,
  CreatePrestamoRequest,
  Prestamo,
} from "@/lib/types";

const money = (value: number) =>
  `$ ${value.toLocaleString("es-CO", { minimumFractionDigits: 0 })}`;

export default function PrestamosPage() {
  const [prestamos, setPrestamos] = useState<Prestamo[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [calculatingId, setCalculatingId] = useState<string | null>(null);
  const [totals, setTotals] = useState<Record<string, number>>({});
  const [form, setForm] = useState<CreatePrestamoRequest>({
    monto: 0,
    clienteId: "",
  });

  const clienteName = (id: string) =>
    clientes.find((c) => c.id === id)?.nombre ?? id;

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [prestamosData, clientesData] = await Promise.all([
        apiFetch<Prestamo[]>("/api/v1/prestamos/activos"),
        apiFetch<Cliente[]>("/api/v1/clientes"),
      ]);
      setPrestamos(Array.isArray(prestamosData) ? prestamosData : []);
      setClientes(Array.isArray(clientesData) ? clientesData : []);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Se requiere iniciar sesión");
      } else {
        setError(
          err instanceof Error ? err.message : "Error al cargar préstamos",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clienteId) {
      setError("Selecciona un cliente");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await apiFetch<Prestamo>("/api/v1/prestamos", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setShowModal(false);
      setForm({ monto: 0, clienteId: "" });
      await load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Se requiere iniciar sesión");
      } else {
        setError(
          err instanceof Error ? err.message : "Error al crear préstamo",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCalculate = async (id: string) => {
    setCalculatingId(id);
    setError(null);
    try {
      const data = await apiFetch<{ total: number }>(
        `/api/v1/prestamos/${id}/total-pagar`,
        { method: "PATCH" },
      );
      setTotals((prev) => ({ ...prev, [id]: data.total }));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Se requiere iniciar sesión");
      } else {
        setError(
          err instanceof Error ? err.message : "Error al calcular total",
        );
      }
    } finally {
      setCalculatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Préstamos</h1>
          <p className="mt-1 text-sm text-slate-500">
            Listado de préstamos activos (pendientes).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          + Nuevo Préstamo
        </button>
      </div>

      {error ? (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
          </div>
        ) : prestamos.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-500">
            No hay préstamos activos.
          </div>
        ) : (
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Monto
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total a pagar
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {prestamos.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">
                    {clienteName(p.clienteId)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {money(p.monto)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {p.fecha}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                      {p.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {totals[p.id] !== undefined
                      ? money(totals[p.id])
                      : "—"}
                  </td>
                  <td className="px-6 py-4 text-right text-sm">
                    <button
                      type="button"
                      onClick={() => handleCalculate(p.id)}
                      disabled={calculatingId === p.id}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
                    >
                      {calculatingId === p.id
                        ? "Calculando..."
                        : "Calcular total"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">
              Nuevo Préstamo
            </h2>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Cliente
                </label>
                <select
                  required
                  value={form.clienteId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, clienteId: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">Selecciona un cliente</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.tipoCliente})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Monto
                </label>
                <input
                  required
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={form.monto}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, monto: Number(e.target.value) }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}