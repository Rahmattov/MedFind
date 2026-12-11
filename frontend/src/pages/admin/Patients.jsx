
import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://medfind-0woa.onrender.com/api"
).replace(/\/$/, "");

const fieldClass =
  "rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-600";

export default function Patients() {
  const { token } = useOutletContext();

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);

  const request = useCallback(
    async (path, options = {}) => {
      const response = await fetch(`${API}${path}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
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

    const query = params.toString();

    setLoading(true);
    setError("");

    request(`/admin/clients${query ? `?${query}` : ""}`, {
      signal: controller.signal,
    })
      .then((data) => {
        if (!controller.signal.aborted) {
          setPatients(
            Array.isArray(data) ? data : data?.items ?? []
          );
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [request, appliedSearch, reload]);

  function handleSearch(event) {
    event.preventDefault();
    setAppliedSearch(search.trim());
    setReload((value) => value + 1);
  }

  async function toggleActive(patient) {
    const id = patient.id ?? patient.patientId ?? patient.userId;

    if (id == null) return;

    const isActive = !patient.isActive;

    setBusyId(id);
    setError("");
    setNotice("");

    try {
      await request(`/admin/clients/${id}/active`, {
        method: "PUT",
        body: JSON.stringify({ isActive }),
      });

      setNotice(
        isActive
          ? "Patient activated successfully."
          : "Patient deactivated successfully."
      );

      setPatients((previous) =>
        previous.map((item) => {
          const itemId =
            item.id ?? item.patientId ?? item.userId;

          return itemId === id
            ? { ...item, isActive }
            : item;
        })
      );

      setReload((value) => value + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Patients
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage registered patients and their account status.
        </p>
      </div>

      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          type="search"
          aria-label="Search by name or email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or email..."
          className={`${fieldClass} min-w-0 flex-1`}
        />

        <button
          type="submit"
          disabled={busyId !== null}
          className="rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
        >
          Search
        </button>
      </form>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Success message */}
      {notice && (
        <div
          role="status"
          className="rounded-xl bg-green-50 p-4 text-sm text-green-700"
        >
          {notice}
        </div>
      )}

      {/* Patients table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <p role="status" className="p-8 text-slate-500">
            Loading patients...
          </p>
        ) : error ? (
          <p className="p-8 text-red-600">
            Unable to load patients.
          </p>
        ) : patients.length === 0 ? (
          <p className="p-8 text-slate-500">
            No patients found.
          </p>
        ) : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th scope="col" className="p-4">
                  Patient
                </th>

                <th scope="col" className="p-4">
                  Email
                </th>

                <th scope="col" className="p-4">
                  Phone
                </th>

                <th scope="col" className="p-4">
                  Status
                </th>

                <th scope="col" className="p-4">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {patients.map((patient, index) => {
                const id =
                  patient.id ??
                  patient.patientId ??
                  patient.userId;

                const active = patient.isActive;

                return (
                  <tr
                    key={id ?? index}
                    className="border-t border-slate-100"
                  >
                    <th
                      scope="row"
                      className="p-4 font-medium text-slate-900"
                    >
                      {patient.fullName ||
                        patient.name ||
                        "Unnamed"}
                    </th>

                    <td className="break-all p-4">
                      {patient.email || "—"}
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {patient.phoneNumber ||
                        patient.phone ||
                        "—"}
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        type="button"
                        disabled={
                          id == null || busyId !== null
                        }
                        onClick={() => toggleActive(patient)}
                        className={`whitespace-nowrap rounded-lg px-3 py-2 text-white disabled:opacity-50 ${
                          active
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-green-600 hover:bg-green-700"
                        }`}
                      >
                        {busyId === id
                          ? "Please wait..."
                          : active
                            ? "Deactivate"
                            : "Activate"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
