"use client";

import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import type { Loan, Payment, PaymentRequest } from "@/lib/types";

const money = (value: number) =>
  `$ ${value.toLocaleString("es-CO", { minimumFractionDigits: 2 })}`;

export default function PagosPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [selectedLoanId, setSelectedLoanId] = useState<string>("");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<PaymentRequest>({ amount: 0 });

  const loadLoans = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Loan[]>("/api/loans");
      setLoans(Array.isArray(data) ? data : []);
      if (Array.isArray(data) && data.length > 0) {
        setSelectedLoanId(data[0].id);
      }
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

  const loadPayments = async (loanId: string) => {
    if (!loanId) {
      setPayments([]);
      return;
    }
    setLoadingPayments(true);
    setError(null);
    try {
      const data = await apiFetch<Payment[]>(`/api/loans/${loanId}/payments`);
      setPayments(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Se requiere iniciar sesión");
      } else {
        setError(
          err instanceof Error ? err.message : "Error al cargar pagos",
        );
      }
      setPayments([]);
    } finally {
      setLoadingPayments(false);
    }
  };

  useEffect(() => {
    loadLoans();
  }, []);

  useEffect(() => {
    if (selectedLoanId) {
      loadPayments(selectedLoanId);
    }
  }, [selectedLoanId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLoanId) {
      setError("Selecciona un préstamo");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await apiFetch<Payment>(`/api/loans/${selectedLoanId}/payments`, {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({ amount: 0 });
      await loadPayments(selectedLoanId);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Se requiere iniciar sesión");
      } else {
        setError(err instanceof Error ? err.message : "Error al registrar pago");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Pagos</h1>
        <p className="mt-1 text-sm text-slate-500">
          Historial y registro de pagos por préstamo.
        </p>
      </div>

      {error ? (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <label className="block text-sm font-medium text-slate-700">
          Préstamo
        </label>
        {loading ? (
          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
            Cargando préstamos...
          </div>
        ) : loans.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            No hay préstamos JPA registrados.
          </p>
        ) : (
          <select
            value={selectedLoanId}
            onChange={(e) => setSelectedLoanId(e.target.value)}
            className="mt-1 w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {loans.map((l) => (
              <option key={l.id} value={l.id}>
                {l.id} (cliente {l.clientId})
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              Registrar pago
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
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
                  Fecha de pago
                </label>
                <input
                  type="date"
                  value={form.paymentDate ?? ""}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      paymentDate: e.target.value || undefined,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={saving || !selectedLoanId}
                className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? "Registrando..." : "Registrar pago"}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {loadingPayments ? (
              <div className="flex items-center justify-center py-16">
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
              </div>
            ) : payments.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-500">
                No hay pagos registrados para este préstamo.
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Monto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Fecha de pago
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Creado
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        {money(p.amount)}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {p.paymentDate}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {p.createdAt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}