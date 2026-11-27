"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Loan, LoanRequest, LoanStatus } from "@/lib/types";

const money = (value: number) =>
  `$ ${value.toLocaleString("es-CO", { minimumFractionDigits: 2 })}`;

const emptyForm: LoanRequest = {
  clientId: "",
  amount: 0,
  interestRate: 0.1,
  startDate: new Date().toISOString().slice(0, 10),
  endDate: "",
  status: "ACTIVE",
  tenantId: "",
};

export default function PrestamosPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [calculatingId, setCalculatingId] = useState<string | null>(null);
  const [interestResult, setInterestResult] = useState<Record<string, number>>({});
  const [form, setForm] = useState<LoanRequest>({ ...emptyForm });

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Loan[]>("/api/loans");
      setLoans(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Se requiere iniciar sesión");
      } else {
        setError(err instanceof Error ? err.message : "Error al cargar préstamos");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (user) {
      setForm((f) => ({ ...f, tenantId: user }));
    }
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload: LoanRequest = {
        ...form,
        tenantId: form.tenantId || user || "default",
        interestRate: form.interestRate ? Number(form.interestRate) : 0.1,
        endDate: form.endDate || undefined,
      };
      await apiFetch<Loan>("/api/loans", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setShowModal(false);
      setForm({ ...emptyForm, tenantId: user || "default" });
      await load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Se requiere iniciar sesión");
      } else {
        setError(err instanceof Error ? err.message : "Error al crear préstamo");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCalculate = async (id: string) => {
    setCalculatingId(id);
    setError(null);
    try {
      const data = await apiFetch<{ interest: number }>(
        `/api/loans/${id}/calculate-interest`,
      );
      setInterestResult((prev) => ({ ...prev, [id]: data.interest }));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Se requiere iniciar sesión");
      } else {
        setError(
          err instanceof Error ? err.message : "Error al calcular interés",
        );
      }
    } finally {
      setCalculatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar este préstamo?")) return;
    setError(null);
    try {
      await apiFetch<void>(`/api/loans/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Se requiere iniciar sesión");
      } else {
        setError(err instanceof Error ? err.message : "Error al eliminar préstamo");
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Préstamos</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gestión de préstamos (JPA).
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
        ) : loans.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-500">
            No hay préstamos registrados.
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
                  Tasa
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Inicio
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Fin
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total a pagar
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Interés calc.
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loans.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {l.clientId}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">
                    {money(l.amount)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {(l.interestRate * 100).toFixed(0)}%
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {l.startDate}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {l.endDate ?? "—"}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                      {l.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {money(l.totalToPay)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {interestResult[l.id] !== undefined
                      ? money(interestResult[l.id])
                      : "—"}
                  </td>
                  <td className="px-6 py-4 text-right text-sm">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleCalculate(l.id)}
                        disabled={calculatingId === l.id}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
                      >
                        {calculatingId === l.id ? "..." : "Interés"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(l.id)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">
              Nuevo Préstamo
            </h2>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Client ID (UUID)
                </label>
                <input
                  required
                  value={form.clientId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, clientId: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Monto
                  </label>
                  <input
                    required
                    type="number"
                    min={0.01}
                    step="0.01"
                    value={form.amount}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, amount: Number(e.target.value) }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Tasa (decimal)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.interestRate}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        interestRate: Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Fecha inicio
                  </label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, startDate: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Fecha fin
                  </label>
                  <input
                    type="date"
                    value={form.endDate ?? ""}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, endDate: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Estado
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      status: e.target.value as LoanStatus,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="PAID">PAID</option>
                </select>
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