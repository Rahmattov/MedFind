
import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://medfind-0woa.onrender.com/api"
).replace(/\/$/, "");

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

function getDoctorId(doctor) {
  return doctor.id ?? doctor.doctorId;
}

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "DR"
  );
}

function StatusBadge({ verified }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        verified
          ? "bg-emerald-50 text-emerald-700"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          verified ? "bg-emerald-500" : "bg-amber-500"
        }`}
      />
      {verified ? "Verified" : "Pending"}
    </span>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="border-b border-slate-100 py-3 last:border-0">
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="break-words text-sm font-medium text-slate-800">
        {value ?? "—"}
      </p>
    </div>
  );
}

export default function Doctors() {
  const { token } = useOutletContext();

  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState("all");

  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);

  const selectedDoctor =
    doctors.find((doctor) => getDoctorId(doctor) === selectedId) ??
    null;

  const request = useCallback(
    async (path, options = {}) => {
      const response = await fetch(`${API}${path}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(options.body
            ? { "Content-Type": "application/json" }
            : {}),
          ...options.headers,
        },
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.error ||
            data?.message ||
            data?.title ||
            `Request failed (${response.status})`
        );
      }

      return data;
    },
    [token]
  );

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();

    if (appliedSearch) {
      params.set("q", appliedSearch);
    }

    if (verifiedFilter !== "all") {
      params.set("verified", verifiedFilter);
    }

    const query = params.toString();

    setLoading(true);
    setError("");

    request(`/admin/doctors${query ? `?${query}` : ""}`, {
      signal: controller.signal,
    })
      .then((data) => {
        if (controller.signal.aborted) return;

        const list = Array.isArray(data)
          ? data
          : data?.items ?? [];

        setDoctors(list);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message || "Failed to load doctors.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [request, appliedSearch, verifiedFilter, reload]);

  function handleSearch(event) {
    event.preventDefault();
    setAppliedSearch(search.trim());
    setReload((value) => value + 1);
  }

  function handleReset() {
    setSearch("");
    setAppliedSearch("");
    setVerifiedFilter("all");
    setSelectedId(null);
    setReload((value) => value + 1);
  }

  async function toggleVerification(doctor) {
    const id = getDoctorId(doctor);

    if (id == null || busyId !== null) return;

    const isVerified = !doctor.isVerified;

    setBusyId(id);
    setError("");
    setNotice("");

    try {
      await request(`/admin/doctors/${id}/verification`, {
        method: "PUT",
        body: JSON.stringify({ isVerified }),
      });

      // Update the list and details immediately.
      setDoctors((previous) =>
        previous.map((item) =>
          getDoctorId(item) === id
            ? { ...item, isVerified }
            : item
        )
      );

      setNotice(
        isVerified
          ? "Doctor verified successfully."
          : "Doctor verification revoked."
      );

      // Synchronize with the backend.
      setReload((value) => value + 1);
    } catch (err) {
      setError(err.message || "Failed to update verification.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Doctors Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View registered doctors, manage profiles and verification.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setReload((value) => value + 1)}
          disabled={loading}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {/* Search and filters */}
      <form
        onSubmit={handleSearch}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="min-w-0 flex-1">
            <input
              type="search"
              aria-label="Search doctors"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email..."
              className={fieldClass}
            />
          </div>

          <select
            aria-label="Verification status"
            value={verifiedFilter}
            onChange={(event) =>
              setVerifiedFilter(event.target.value)
            }
            className={`${fieldClass} lg:w-52`}
          >
            <option value="all">All statuses</option>
            <option value="true">Verified</option>
            <option value="false">Pending</option>
          </select>

          <button
            type="submit"
            className="rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            Search
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </form>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          {notice}
        </div>
      )}

      {/* Main content */}
      <div
        className={`grid min-w-0 gap-5 ${
          selectedDoctor ? "xl:grid-cols-[minmax(0,1fr)_360px]" : ""
        }`}
      >
        {/* Doctors table */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">
                    Doctor
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Contact
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Status
                  </th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading || error || doctors.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      {loading
                        ? "Loading doctors..."
                        : error
                          ? "Unable to display doctors."
                          : "No doctors found."}
                    </td>
                  </tr>
                ) : (
                  doctors.map((doctor, index) => {
                    const id = getDoctorId(doctor);
                    const selected = selectedId === id;

                    return (
                      <tr
                        key={id ?? index}
                        className={`transition ${
                          selected
                            ? "bg-teal-50"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setSelectedId(id)}
                            disabled={id == null}
                            className="flex items-center gap-3 text-left disabled:cursor-not-allowed"
                          >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-sm font-bold text-teal-700">
                              {getInitials(doctor.fullName)}
                            </div>

                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900">
                                {doctor.fullName || "Unnamed"}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-400">
                                View details
                              </p>
                            </div>
                          </button>
                        </td>

                        <td className="px-5 py-4">
                          <p className="break-all text-slate-700">
                            {doctor.email || "—"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {doctor.phoneNumber ||
                              doctor.phone ||
                              "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge
                            verified={doctor.isVerified}
                          />
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedId(id)}
                            disabled={id == null}
                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-teal-700 transition hover:bg-teal-50 disabled:opacity-50"
                          >
                            View details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Doctor details panel */}
        {selectedDoctor && (
          <aside className="min-w-0 self-start overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-bold text-slate-900">
                Doctor Details
              </h2>

              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close doctor details"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <div className="p-5">
              {/* Profile header */}
              <div className="flex flex-col items-center border-b border-slate-100 pb-6 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-teal-100 text-2xl font-bold text-teal-700">
                  {getInitials(selectedDoctor.fullName)}
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {selectedDoctor.fullName || "Unnamed"}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Registered Doctor
                </p>

                <div className="mt-3">
                  <StatusBadge
                    verified={selectedDoctor.isVerified}
                  />
                </div>
              </div>

              {/* Doctor information */}
              <div className="mt-3">
                <DetailItem
                  label="Full Name"
                  value={selectedDoctor.fullName}
                />

                <DetailItem
                  label="Email Address"
                  value={selectedDoctor.email}
                />

                <DetailItem
                  label="Phone Number"
                  value={
                    selectedDoctor.phoneNumber ||
                    selectedDoctor.phone
                  }
                />

                <DetailItem
                  label="Verification"
                  value={
                    selectedDoctor.isVerified
                      ? "Verified"
                      : "Pending verification"
                  }
                />

                {selectedDoctor.createdAt && (
                  <DetailItem
                    label="Registration Date"
                    value={
                      Number.isNaN(
                        new Date(
                          selectedDoctor.createdAt
                        ).getTime()
                      )
                        ? "—"
                        : new Date(
                            selectedDoctor.createdAt
                          ).toLocaleDateString()
                    }
                  />
                )}

                {selectedDoctor.specialization && (
                  <DetailItem
                    label="Specialization"
                    value={selectedDoctor.specialization}
                  />
                )}

                {selectedDoctor.experienceYears != null && (
                  <DetailItem
                    label="Experience"
                    value={`${selectedDoctor.experienceYears} years`}
                  />
                )}
              </div>

              {/* Verification actions */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Account Actions
                </p>

                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() =>
                    toggleVerification(selectedDoctor)
                  }
                  className={`w-full rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    selectedDoctor.isVerified
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-teal-700 hover:bg-teal-800"
                  }`}
                >
                  {busyId === getDoctorId(selectedDoctor)
                    ? "Saving..."
                    : selectedDoctor.isVerified
                      ? "Revoke Verification"
                      : "Verify Doctor"}
                </button>

                <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                  {selectedDoctor.isVerified
                    ? "This doctor is currently verified."
                    : "Verify this doctor after reviewing their information."}
                </p>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
