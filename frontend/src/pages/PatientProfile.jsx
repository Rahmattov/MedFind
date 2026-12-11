
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function PatientProfile() {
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
      ? "Пациент"
      : "Пользователь";

  const fields = [
    {
      label: "Электронная почта",
      value: patient?.email,
      icon: "✉",
    },
    {
      label: "Номер телефона",
      value: patient?.phoneNumber || patient?.phone,
      icon: "☎",
    },
    {
      label: "Дата рождения",
      value: formatDate(patient?.dateOfBirth),
      icon: "▦",
    },
    {
      label: "Пол",
      value: formatGender(patient?.gender),
      icon: "◉",
    },
    {
      label: "Город",
      value: patient?.cityName || patient?.city?.name,
      icon: "⌖",
    },
    {
      label: "Адрес",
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
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#173f35] sm:text-4xl">
              Мой профиль
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Управляйте своей личной информацией и настройками аккаунта.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <span>↗</span>
            Выйти из аккаунта
          </button>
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
                {patient?.email || "Электронная почта не указана"}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-emerald-200/20 bg-emerald-200/10 px-4 py-2.5 text-sm font-medium text-emerald-100 sm:self-center">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              {roleLabel}
            </div>
          </div>

          <div className="relative mt-8 border-t border-white/10 pt-5">
            <p className="text-sm leading-6 text-white/65">
              {isClinicManager
                ? "Здесь вы можете просматривать информацию своего аккаунта и перейти к управлению клиникой."
                : "Здесь собрана ваша личная информация и основные возможности аккаунта MedFind."}
            </p>
          </div>
        </section>

        {/* Appointments: patients only */}
        {!isClinicManager && isPatient && (
          <PatientAppointments key={patient?.id} />
        )}

        {/* Main profile content */}
        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[1fr_320px]">


        {/* Personal information */}
        <section className="rounded-3xl border border-[#e5eae3] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#173f35]">
                Личная информация
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Основные данные вашего профиля.
              </p>
            </div>

              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => {
                    setSaveError("");
                    setIsEditing(true);
                  }}
                  className="rounded-xl bg-[#173f35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#245747]"
                >
                  ✎ Редактировать
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-stone-50"
                >
                  Отмена
                </button>
              )
            }
          </div>

          {saveError && (
            <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              {saveError}
            </div>
          )}

          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263e34]">
                  ФИО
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
                    Дата рождения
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
                    Пол
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) =>
                      setFormData({ ...formData, gender: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#dce7dc] bg-[#fafbf9] px-4 py-3 outline-none transition focus:border-[#245747]"
                  >
                    <option value="">Не указан</option>
                    <option value="Male">Мужской</option>
                    <option value="Female">Женский</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263e34]">
                  Город
                </label>
                <select
                  value={formData.cityId}
                  onChange={(e) =>
                    setFormData({ ...formData, cityId: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#dce7dc] bg-[#fafbf9] px-4 py-3 outline-none transition focus:border-[#245747]"
                >
                  <option value="">Выберите город</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl bg-[#f6f8f5] p-4 text-sm leading-6 text-slate-500">
                Email и номер телефона доступны только для просмотра. Их изменение
                пока не поддерживается сервером.
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-[#edf0eb] pt-5">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="rounded-xl border border-stone-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-stone-50 disabled:opacity-50"
                >
                  Отмена
                </button>

                <button
                  type="submit"
                  disabled={saving || !formData.fullName.trim()}
                  className="rounded-xl bg-[#173f35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#245747] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Сохраняем..." : "Сохранить изменения"}
                </button>
              </div>
            </form>
          ) : (
            <dl className="mt-7 grid gap-4 sm:grid-cols-2">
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
                    {value || "Не указано"}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>

      

          {/* Quick actions */}
          <aside className="space-y-5">

            {/* Clinic manager */}
            {isClinicManager && (
              <section className="relative overflow-hidden rounded-3xl bg-[#173f35] p-6 text-white shadow-sm">
                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full border border-white/10" />

                <div className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl">
                    ✚
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-semibold">
                    Кабинет клиники
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-white/65">
                    Управляйте клиникой, информацией и её возможностями.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/clinic-dashboard")}
                    className="mt-6 flex w-full items-center justify-between rounded-xl bg-white px-4 py-3.5 text-sm font-semibold text-[#173f35] transition hover:bg-emerald-50"
                  >
                    Открыть кабинет клиники
                    <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </section>
            )}

            {/* Helpful information */}
            <section className="rounded-3xl border border-[#e5eae3] bg-[#edf4ed] p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-xl text-[#245747]">
                ♥
              </div>

              <h3 className="mt-4 font-display text-lg font-semibold text-[#173f35]">
                Забота о здоровье
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#68776b]">
                MedFind помогает находить специалистов и медицинские услуги
                в одном месте.
              </p>

              <button
                type="button"
                onClick={() => navigate("/search")}
                className="mt-4 text-sm font-semibold text-[#245747] transition hover:text-[#173f35]"
              >
                Найти врача →
              </button>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

const appointmentStatusLabels = {
  Pending: "Ожидает подтверждения",
  Confirmed: "Подтверждена",
  Completed: "Завершена",
  CancelledByPatient: "Отменена пациентом",
  CancelledByDoctor: "Отменена врачом",
  NoShow: "Пациент не пришёл",
};

function PatientAppointments() {
  const [appointments, setAppointments] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    apiRequest("/appointments/me", { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setAppointments(data);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setError(
          error.status === 401 || error.status === 403
            ? "Войдите под аккаунтом пациента, чтобы увидеть записи."
            : "Не удалось загрузить записи. Обновите страницу."
        );
      });

    return () => controller.abort();
  }, []);

  return (
    <section className="mt-7 rounded-3xl border border-[#e5eae3] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eaf2eb] text-xl text-[#245747]">
          ▦
        </div>

        <div>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#173f35]">
            Мои записи
          </h2>
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-5 text-sm text-red-700">
          {error}
        </p>
      ) : appointments === null ? (
        <p role="status" className="mt-5 text-sm text-slate-600">
          Загружаем записи…
        </p>
      ) : appointments.length === 0 ? (
        <div className="mt-5 rounded-2xl bg-[#f7faf6] px-5 py-8 text-center">
          <p className="text-2xl">📅</p>
          <p className="mt-3 font-semibold text-[#173f35]">
            У вас пока нет записей
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Найдите врача и запланируйте свой первый визит.
          </p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-[#e5eae3]">
          {appointments.map((appointment) => (
            <li
              key={appointment.id}
              className="flex flex-wrap items-start justify-between gap-3 py-5"
            >
              <div>
                <h3 className="font-semibold text-[#173f35]">
                  {appointment.doctorName}
                </h3>

                <p className="mt-1 text-sm text-slate-600">
                  {[appointment.clinicName, appointment.clinicAddress]
                    .filter(Boolean)
                    .join(" · ")}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  {formatDate(appointment.date)} в{" "}
                  {appointment.startTime?.slice(0, 5)}
                </p>
              </div>

              <span className="rounded-full bg-[#eaf2eb] px-3 py-1.5 text-xs font-semibold text-[#245747]">
                {appointmentStatusLabels[appointment.status] ??
                  appointment.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatGender(value) {
  if (!value) return "";

  const normalized = String(value).toLowerCase();

  if (normalized === "male") return "Мужской";
  if (normalized === "female") return "Женский";

  return value;
}
