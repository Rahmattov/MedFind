
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import PatientAppointments from "../components/PatientAppointments";

export default function PatientProfile() {
  const { t, i18n } = useTranslation();
  const { patient, logout, refreshProfile, authError } = useAuth();
  const navigate = useNavigate();

  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [cities, setCities] = useState([]);

  async function handleSaveProfile(event) {
    event.preventDefault();

    setSaving(true);
    setSaveError("");

    try {
      await apiRequest("/patients/me", {
        method: "PUT",
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          dateOfBirth: formData.dateOfBirth || null,
          gender: formData.gender || null,
          cityId: formData.cityId ? Number(formData.cityId) : null,
        }),
      });

      await refreshProfile();
      setIsEditing(false);
    } catch (error) {
      setSaveError(error?.message || "Не удалось сохранить изменения.");
    } finally {
      setSaving(false);
    }
  }

  function handleCancelEdit() {
    setIsEditing(false);
    setSaveError("");

    setFormData({
      fullName:
        patient?.fullName ||
        [patient?.firstName, patient?.lastName].filter(Boolean).join(" "),
      dateOfBirth: patient?.dateOfBirth
        ? String(patient.dateOfBirth).slice(0, 10)
        : "",
      gender: patient?.gender || "",
      cityId: patient?.cityId ? String(patient.cityId) : "",
    });
  }

  const [formData, setFormData] = useState({
    fullName: "",
    dateOfBirth: "",
    gender: "",
    cityId: "",
  });

  useEffect(() => {
    if (!patient) return;

    setFormData({
      fullName:
        patient?.fullName ||
        [patient?.firstName, patient?.lastName].filter(Boolean).join(" "),
      dateOfBirth: patient?.dateOfBirth
        ? String(patient.dateOfBirth).slice(0, 10)
        : "",
      gender: patient?.gender || "",
      cityId: patient?.cityId ? String(patient.cityId) : "",
    });
  }, [patient]);

  useEffect(() => {
    apiRequest("/cities")
      .then((data) => setCities(Array.isArray(data) ? data : []))
      .catch(() => setCities([]));
  }, []);

  const role = String(
    patient?.role ?? patient?.roles?.[0] ?? ""
  ).toLowerCase();

  const isClinicManager = role === "clinicmanager";
  const isPatient = role === "patient";

  const fullName =
    patient?.fullName ||
    [patient?.firstName, patient?.lastName].filter(Boolean).join(" ") ||
    patient?.name ||
    "Пользователь";

  const initials =
    fullName
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "П";

  const roleLabel = isClinicManager
    ? "Менеджер клиники"
    : isPatient
      ? t("profilePage.accountBadge")
      : "Пользователь";

  const fields = [
    {
      label: t("profilePage.email"),
      value: patient?.email,
      icon: "✉",
    },
    {
      label: t("profilePage.phone"),
      value: patient?.phoneNumber || patient?.phone,
      icon: "☎",
    },
    {
      label: t("profilePage.dob"),
      value: formatDate(patient?.dateOfBirth, i18n.language),
      icon: "▦",
    },
    {
      label: t("profilePage.gender"),
      value: formatGender(patient?.gender, t),
      icon: "◉",
    },
    {
      label: t("profilePage.city"),
      value: patient?.cityName || patient?.city?.name,
      icon: "⌖",
    },
    {
      label: t("profilePage.address"),
      value: patient?.address,
      icon: "⌖",
    },
  ];

  async function handleRefresh() {
    setRefreshing(true);
    setRefreshError("");

    try {
      await refreshProfile();
    } catch (error) {
      setRefreshError(error?.message || "Не удалось обновить данные.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/", { replace: true });
  }

  return (
    <main className="min-h-screen bg-[#f6f8f5] px-4 py-8 text-slate-800 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-6xl">
        {/* Page heading */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#245747]">
              {t("profilePage.eyebrow")}
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#173f35] sm:text-4xl">
              {t("profilePage.title")}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              {t("profilePage.subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/search"
              className="inline-flex items-center justify-center rounded-xl bg-[#173f35] px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-[#245747]"
            >
              {t("profilePage.findDoctor")}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white px-5 py-3 text-center text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              {t("profilePage.logout")}
            </button>
          </div>
        </div>

        {/* Profile hero */}
        <section className="relative overflow-hidden rounded-[2rem] bg-[#173f35] p-7 text-white shadow-lg sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-12 h-48 w-48 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-emerald-300/10 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[1.8rem] border border-white/15 bg-white/10 font-display text-3xl font-semibold text-emerald-100 shadow-inner">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="mt-2 break-words font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {fullName}
              </h2>

              <p className="mt-2 break-words text-sm text-white/65">
                {patient?.email || t("profilePage.emailNotSpecified")}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-emerald-200/20 bg-emerald-200/10 px-4 py-2.5 text-sm font-medium text-emerald-100 sm:self-center">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              {roleLabel}
            </div>
          </div>
        </section>

        {/* Personal information */}
        <section className="mt-6 rounded-3xl border border-[#e5eae3] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#173f35]">
                {t("profilePage.personalDataTitle")}
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                {t("profilePage.personalDataSubtitle")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dce7dc] bg-[#f7faf6] px-4 py-3 text-sm font-semibold text-[#245747] transition hover:bg-[#eaf2eb] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span aria-hidden="true">{refreshing ? "◌" : "↻"}</span>
                {refreshing ? t("profilePage.refreshing") : t("profilePage.refresh")}
              </button>

              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => {
                    setSaveError("");
                    setIsEditing(true);
                  }}
                  className="rounded-xl bg-[#173f35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#245747]"
                >
                  {t("profilePage.editBtn")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-stone-50"
                >
                  {t("profilePage.cancelBtn")}
                </button>
              )}
            </div>
          </div>

          {authError && (
            <div
              role="status"
              className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4"
            >
              <p className="font-semibold text-amber-950">
                Не удалось связаться с сервером
              </p>
              <p className="mt-1 text-sm leading-6 text-amber-800">
                Показаны доступные сохранённые данные. Попробуйте обновить
                профиль.
              </p>
            </div>
          )}

          {refreshError && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm leading-6 text-red-700"
            >
              {refreshError}
            </div>
          )}

          {saveError && (
            <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              {saveError}
            </div>
          )}

          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263e34]">
                  {t("profilePage.fullNameLabel")}
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#dce7dc] bg-[#fafbf9] px-4 py-3 outline-none transition focus:border-[#245747] focus:ring-2 focus:ring-[#245747]/10"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263e34]">
                    {t("profilePage.dob")}
                  </label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) =>
                      setFormData({ ...formData, dateOfBirth: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#dce7dc] bg-[#fafbf9] px-4 py-3 outline-none transition focus:border-[#245747]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263e34]">
                    {t("profilePage.gender")}
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) =>
                      setFormData({ ...formData, gender: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#dce7dc] bg-[#fafbf9] px-4 py-3 outline-none transition focus:border-[#245747]"
                  >
                    <option value="">{t("profilePage.notSpecified")}</option>
                    <option value="Male">{t("profilePage.male")}</option>
                    <option value="Female">{t("profilePage.female")}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263e34]">
                  {t("profilePage.city")}
                </label>
                <select
                  value={formData.cityId}
                  onChange={(e) =>
                    setFormData({ ...formData, cityId: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#dce7dc] bg-[#fafbf9] px-4 py-3 outline-none transition focus:border-[#245747]"
                >
                  <option value="">{t("profilePage.chooseCity")}</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl bg-[#f6f8f5] p-4 text-sm leading-6 text-slate-500">
                {t("profilePage.readOnlyHint")}
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-[#edf0eb] pt-5">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="rounded-xl border border-stone-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-stone-50 disabled:opacity-50"
                >
                  {t("profilePage.cancelBtn")}
                </button>

                <button
                  type="submit"
                  disabled={saving || !formData.fullName.trim()}
                  className="rounded-xl bg-[#173f35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#245747] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? t("profilePage.saving") : t("profilePage.saveChanges")}
                </button>
              </div>
            </form>
          ) : (
            <dl className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {fields.map(({ label, value, icon }) => (
                <div
                  key={label}
                  className="min-w-0 rounded-2xl border border-[#edf0eb] bg-[#fafbf9] p-5 transition hover:border-[#cbdccb]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf2eb] text-lg text-[#245747]">
                      {icon}
                    </span>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {label}
                    </dt>
                  </div>

                  <dd className="mt-4 break-words text-sm font-semibold leading-6 text-[#263e34]">
                    {value || t("profilePage.notSpecified")}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {/* Appointments: patients only (full component with Upcoming/History & Cancel) */}
        <PatientAppointments patient={patient} />
      </div>
    </main>
  );
}

function formatDate(value, lang = "ru") {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const locale = lang?.startsWith("en") ? "en-US" : "ru-RU";

  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatGender(value, t) {
  if (!value) return "";

  const normalized = String(value).toLowerCase();

  if (normalized === "male") return t ? t("profilePage.male") : "Мужской";
  if (normalized === "female") return t ? t("profilePage.female") : "Женский";

  return value;
}
