import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";

const API = (
  import.meta.env.VITE_API_BASE_URL || "https://medfind-0woa.onrender.com/api"
).replace(/\/$/, "");

async function request(token, path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || data?.title || `HTTP ${response.status}`,
    );
  }

  return data;
}

export default function DoctorAssignments() {
  const { token } = useOutletContext();
  const [doctors, setDoctors] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [selectedClinics, setSelectedClinics] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyRow, setBusyRow] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async (signal) => {
    setLoading(true);
    setError("");

    try {
      const [doctorList, clinicList] = await Promise.all([
        request(token, "/admin/doctor-assignments", { signal }),
        request(token, "/admin/assignable-clinics", { signal }),
      ]);

      if (signal?.aborted) return;

      setDoctors(doctorList);
      setClinics(clinicList);
      setSelectedClinics({});
    } catch (err) {
      if (!signal?.aborted) setError(err.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  async function saveAssignment(doctor, currentClinic, rowKey) {
    const clinicId = selectedClinics[rowKey];
    if (!clinicId || busyRow !== null) return;

    setBusyRow(rowKey);
    setError("");
    setNotice("");

    const basePath = `/admin/doctors/${doctor.id}/clinics`;
    const path = currentClinic
      ? `${basePath}/${currentClinic.id}/replace/${clinicId}`
      : `${basePath}/${clinicId}`;

    try {
      await request(token, path, { method: "PUT" });
      await loadData();
      setNotice(`Clinic assignment saved for ${doctor.fullName}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyRow(null);
    }
  }

  const unassigned = doctors.filter((doctor) => doctor.clinics.length === 0);
  const assigned = doctors.filter((doctor) => doctor.clinics.length > 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-slate-900">
          Doctor Assignments
        </h1>

        <button
          type="button"
          onClick={() => {
            setNotice("");
            loadData();
          }}
          disabled={loading || busyRow !== null}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Refresh
        </button>
      </header>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {notice && (
        <p role="status" className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {notice}
        </p>
      )}

      {loading ? (
        <p role="status" className="text-sm text-slate-600">
          Loading assignments…
        </p>
      ) : (
        [
          { title: "Unassigned doctors", doctors: unassigned },
          { title: "Assigned doctors", doctors: assigned },
        ].map(({ title, doctors: group }) => (
          <section key={title} className="rounded-xl border border-slate-200 bg-white">
            <h2 className="p-4 text-lg font-semibold text-slate-900">
              {title} ({group.length})
            </h2>

            {group.length === 0 ? (
              <p className="px-4 pb-4 text-sm text-slate-500">
                No doctors in this list.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th scope="col" className="p-4">Doctor</th>
                      <th scope="col" className="p-4">Current clinic</th>
                      <th scope="col" className="p-4">New clinic</th>
                      <th scope="col" className="p-4">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {group.map((doctor) => {
                      const currentClinics = doctor.clinics.length
                        ? doctor.clinics
                        : [null];

                      const choices = clinics.filter(
                        (clinic) => !doctor.clinics.some(
                          (current) => current.id === clinic.id,
                        ),
                      );

                      return currentClinics.map((currentClinic) => {
                        const rowKey = `${doctor.id}:${currentClinic?.id ?? "new"}`;
                        const selected = selectedClinics[rowKey] || "";

                        return (
                          <tr key={rowKey} className="border-t border-slate-100">
                            <td className="p-4">
                              <p className="font-medium text-slate-900">
                                {doctor.fullName}
                              </p>
                              <p className="text-slate-500">{doctor.email}</p>
                            </td>

                            <td className="p-4">
                              {currentClinic?.name ?? "Unassigned"}
                            </td>

                            <td className="p-4">
                              <select
                                aria-label={`New clinic for ${doctor.fullName} (${currentClinic?.name ?? "unassigned"})`}
                                value={selected}
                                disabled={!choices.length || busyRow !== null}
                                onChange={(event) => {
                                  const value = event.target.value;
                                  setSelectedClinics((previous) => ({
                                    ...previous,
                                    [rowKey]: value,
                                  }));
                                }}
                                className="min-w-48 rounded-lg border border-slate-300 bg-white px-3 py-2"
                              >
                                <option value="">
                                  {choices.length
                                    ? "Choose a clinic"
                                    : "No clinics available"}
                                </option>
                                {choices.map((clinic) => (
                                  <option key={clinic.id} value={clinic.id}>
                                    {clinic.name}
                                    {clinic.cityName ? ` — ${clinic.cityName}` : ""}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="p-4">
                              <button
                                type="button"
                                disabled={!selected || busyRow !== null}
                                onClick={() =>
                                  saveAssignment(doctor, currentClinic, rowKey)
                                }
                                className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                              >
                                {busyRow === rowKey
                                  ? "Saving…"
                                  : currentClinic
                                    ? "Reassign"
                                    : "Assign"}
                              </button>
                            </td>
                          </tr>
                        );
                      });
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))
      )}
    </div>
  );
}