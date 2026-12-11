import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cancelAppointment, listMyAppointments } from "../api/appointments";
import { formatSpecialtyName } from "../pages/doctorSearchUtils";
import { groupAppointments } from "./appointmentGroups";

const statusStyles = {
  Pending: "border-amber-200 bg-amber-50 text-amber-800",
  Confirmed: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Completed: "border-teal-200 bg-teal-50 text-teal-800",
  CancelledByPatient: "border-stone-200 bg-stone-50 text-stone-700",
  CancelledByDoctor: "border-orange-200 bg-orange-50 text-orange-800",
  NoShow: "border-red-200 bg-red-50 text-red-700",
};

function formatDate(value, fallback, lang = "ru") {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return fallback;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return fallback;
  const locale = lang?.startsWith("en") ? "en-US" : "ru-RU";
  return new Intl.DateTimeFormat(locale, {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(date);
}

function formatTime(value, fallback) {
  return /^\d{2}:\d{2}/.test(value ?? "") ? value.slice(0, 5) : fallback;
}

export default function PatientAppointments({ patient }) {
  const { t, i18n } = useTranslation();
  const labels = t("patientAppointments", { returnObjects: true });
  const [state, setState] = useState({ loading: true, error: false, items: [] });
  const [attempt, setAttempt] = useState(0);
  const [group, setGroup] = useState("upcoming");
  const [cancellingId, setCancellingId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const roles = patient?.roles?.length ? patient.roles : [patient?.role];
  const isPatient = roles.some((role) => String(role).toLowerCase() === "patient");
  const patientId = patient?.id;

  useEffect(() => {
    if (!isPatient) return;
    const controller = new AbortController();
    setState({ loading: true, error: false, items: [] });

    listMyAppointments({ signal: controller.signal })
      .then((items) => {
        if (!Array.isArray(items)) throw new Error("Invalid appointment response");
        if (!controller.signal.aborted) setState({ loading: false, error: false, items });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ loading: false, error: true, items: [] });
      });

    return () => controller.abort();
  }, [isPatient, patientId, attempt]);

  if (!isPatient) return null;

  async function handleCancel(appointmentId) {
    if (cancellingId !== null) return;
    const confirmed = window.confirm(labels.cancelConfirm || "Вы уверены, что хотите отменить эту запись?");
    if (!confirmed) return;

    setCancellingId(appointmentId);
    setFeedback(null);

    try {
      await cancelAppointment(appointmentId);
      setFeedback({
        type: "success",
        message: labels.cancelSuccess || "Запись успешно отменена.",
      });
      setAttempt((value) => value + 1);
    } catch (error) {
      setFeedback({
        type: "error",
        message: error?.message || labels.cancelError || "Не удалось отменить запись. Попробуйте ещё раз.",
      });
    } finally {
      setCancellingId(null);
    }
  }

  const fallback = labels.notSpecified;
  const groups = groupAppointments(state.items);
  const visibleItems = groups[group];
  return (
    <section aria-labelledby="patient-appointments-title" className="mt-6 rounded-3xl border border-[#e5eae3] bg-white p-6 shadow-sm sm:p-8">
      <h2 id="patient-appointments-title" className="font-display text-2xl font-semibold text-[#173f35]">
        {labels.title}
      </h2>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-5 rounded-2xl border p-4 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-100 bg-red-50 text-red-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {state.loading ? (
        <p role="status" className="mt-5 text-sm text-slate-500">{labels.loading}</p>
      ) : state.error ? (
        <div role="alert" className="mt-5 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <p>{labels.error}</p>
          <button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-3 rounded-xl border border-red-200 bg-white px-4 py-2 font-semibold transition hover:bg-red-50">
            {labels.retry}
          </button>
        </div>
      ) : (
        <>
        <div role="group" aria-label={labels.groupLabel} className="mt-5 flex flex-wrap gap-2 rounded-2xl bg-[#f6f8f5] p-1.5 sm:inline-flex">
          {(["upcoming", "history"]).map((name) => (
            <button key={name} type="button" aria-pressed={group === name} onClick={() => setGroup(name)} className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition sm:flex-none ${group === name ? "bg-white text-[#173f35] shadow-sm" : "text-slate-500 hover:text-[#245747]"}`}>
              {labels[name]} <span className="rounded-full bg-[#eaf2eb] px-2 py-0.5 text-xs text-[#245747]">{groups[name].length}</span>
            </button>
          ))}
        </div>
        {visibleItems.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#d8e3d9] bg-[#fafbf9] px-6 py-10 text-center">
            <p className="text-sm font-medium leading-6 text-slate-600">
              {group === "upcoming" ? labels.emptyUpcoming : labels.emptyHistory}
            </p>
            {group === "upcoming" && (
              <Link
                to="/search"
                className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#173f35] px-4 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-[#245747]"
              >
                {labels.bookDoctor || "Записаться к врачу"}
              </Link>
            )}
          </div>
        ) : <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {visibleItems.map((appointment) => (
            <article key={appointment.id} className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#e6ece4] bg-[#fafbf9] p-5 transition hover:border-[#cfe0d2] hover:bg-white hover:shadow-sm">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words text-lg font-semibold text-[#173f35]">
                      {appointment.doctorId ? (
                        <Link
                          to={`/doctor/${appointment.doctorId}`}
                          className="transition hover:text-[#245747] hover:underline"
                        >
                          {appointment.doctorName || fallback}
                        </Link>
                      ) : (
                        appointment.doctorName || fallback
                      )}
                    </h3>
                    <p className="mt-1 break-words text-sm font-medium text-[#245747]">
                      {formatSpecialtyName(appointment.specialty, fallback, i18n.language)}
                    </p>
                  </div>
                  <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyles[appointment.status] || "border-stone-200 bg-stone-50 text-stone-700"}`}>
                    {labels.status?.[appointment.status] || labels.status?.unknown}
                  </span>
                </div>
                <dl className="mt-5 grid gap-3.5 rounded-xl border border-[#edf0eb] bg-white p-4 text-sm sm:grid-cols-2">
                  <div><dt className="text-xs font-medium text-slate-400">{labels.clinic}</dt><dd className="mt-1 break-words font-semibold text-[#263e34]">{appointment.clinicName || fallback}</dd></div>
                  <div><dt className="text-xs font-medium text-slate-400">{labels.date}</dt><dd className="mt-1 font-semibold text-[#263e34]">{formatDate(appointment.date, fallback, i18n.language)}</dd></div>
                  <div><dt className="text-xs font-medium text-slate-400">{labels.time}</dt><dd className="mt-1 font-semibold text-[#263e34]">{formatTime(appointment.startTime, fallback)} – {formatTime(appointment.endTime, fallback)}</dd></div>
                  {appointment.clinicAddress && <div><dt className="text-xs font-medium text-slate-400">{labels.address}</dt><dd className="mt-1 break-words text-[#263e34]">{appointment.clinicAddress}</dd></div>}
                  {appointment.reason && <div className="sm:col-span-2 border-t border-slate-100 pt-2.5"><dt className="text-xs font-medium text-slate-400">{labels.reason}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-[#263e34]">{appointment.reason}</dd></div>}
                </dl>
              </div>
              {group === "upcoming" &&
                (appointment.status === "Pending" || appointment.status === "Confirmed") && (
                  <div className="mt-4 flex items-center justify-end border-t border-[#edf0eb] pt-4">
                    <button
                      type="button"
                      disabled={cancellingId !== null}
                      onClick={() => handleCancel(appointment.id)}
                      className="rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {cancellingId === appointment.id
                        ? (labels.cancelling || "Отменяем...")
                        : (labels.cancelBtn || "Отменить запись")}
                    </button>
                  </div>
                )}
            </article>
          ))}
        </div>}
        </>
      )}
    </section>
  );
}
