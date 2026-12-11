
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import ProfilePhotoForm from "../../components/ProfilePhotoForm";

const API = (
  import.meta.env.VITE_API_BASE_URL || "https://medfind-0woa.onrender.com/api"
).replace(/\/$/, "");

export default function ClinicDetails() {
  const { id } = useParams();

  const { patient } = useAuth();

  const role = (
    patient?.role ?? patient?.roles?.[0] ?? ""
  ).toLowerCase();

  const isPatient = role === "patient";

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorsError, setDoctorsError] = useState("");

  const [expandedDoctor, setExpandedDoctor] = useState(null);
  const [reviews, setReviews] = useState({});
  const [reviewForms, setReviewForms] = useState({});
  const [reviewMessages, setReviewMessages] = useState({});
  const [reviewSubmitting, setReviewSubmitting] = useState(null);

  const [clinic, setClinic] = useState(null);
  const services = clinic?.services || clinic?.Services || [];

  // Services filters
  const [serviceSearch, setServiceSearch] = useState("");
  const [minServicePrice, setMinServicePrice] = useState("");
  const [maxServicePrice, setMaxServicePrice] = useState("");
  const [serviceSort, setServiceSort] = useState("default");

  // Doctors filters
  const [doctorSearch, setDoctorSearch] = useState("");
  const [doctorSpecialty, setDoctorSpecialty] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setClinic(null);

    fetch(`${API}/clinics/${encodeURIComponent(id)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Клиника не найдена или ещё не опубликована."
              : data?.message ||
                  data?.title ||
                  "Не удалось загрузить клинику."
          );
        }

        return data;
      })
      .then((data) => {
        if (active) setClinic(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Ошибка загрузки.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
  let active = true;

  async function loadDoctors() {
    setDoctorsLoading(true);
    setDoctorsError("");

    try {
      const params = new URLSearchParams({
        clinicId: id,
        page: "1",
        pageSize: "50",
      });

      const response = await fetch(`${API}/doctors?${params}`);

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || data?.error || "Не удалось загрузить врачей."
        );
      }

      if (active) {
        setDoctors(
          Array.isArray(data) ? data : data?.items ?? data?.Items ?? []
        );
      }
      } catch (err) {
      if (active) {
        setDoctorsError(err.message || "Ошибка загрузки врачей.");
      }
      } finally {
        if (active) setDoctorsLoading(false);
      }
    }

    if (id) loadDoctors();

    return () => {
      active = false;
    };
  }, [id]);

  const name = clinic?.name || clinic?.Name || "Медицинская клиника";
  const photo = clinic?.photoUrl || clinic?.PhotoUrl;
  const address = clinic?.address || clinic?.Address;
  const city = clinic?.cityName || clinic?.CityName;
  const phone = clinic?.phone || clinic?.Phone;
  const description = clinic?.description || clinic?.Description;
  async function toggleReviews(doctorId) {
  if (expandedDoctor === doctorId) {
    setExpandedDoctor(null);
    return;
  }

  setExpandedDoctor(doctorId);

  if (reviews[doctorId]) return;

  try {
    const response = await fetch(
      `${API}/doctors/${doctorId}/reviews`
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.message || "Не удалось загрузить отзывы.");
    }

    setReviews((current) => ({
      ...current,
      [doctorId]: data,
    }));
  } catch (err) {
    setReviewMessages((current) => ({
      ...current,
      [doctorId]: err.message,
    }));
  }
}

  async function submitReview(doctorId) {
    const token = localStorage.getItem("medfind_access_token");
    const form = reviewForms[doctorId] || {
      rating: 5,
      comment: "",
    };

    if (!token) {
      setReviewMessages((current) => ({
        ...current,
        [doctorId]: "Сначала войдите в аккаунт.",
      }));
      return;
    }

    if (!form.comment.trim()) {
      setReviewMessages((current) => ({
        ...current,
        [doctorId]: "Напишите комментарий.",
      }));
      return;
    }

    setReviewSubmitting(doctorId);

    try {
      const response = await fetch(
        `${API}/doctors/${doctorId}/reviews`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            rating: form.rating,
            comment: form.comment.trim(),
          }),
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.error || data?.message || "Не удалось отправить отзыв."
        );
      }

      setReviewForms((current) => ({
        ...current,
        [doctorId]: { rating: 5, comment: "" },
      }));

      setReviewMessages((current) => ({
        ...current,
        [doctorId]: "Спасибо! Ваш отзыв опубликован.",
      }));

      const updated = await fetch(
        `${API}/doctors/${doctorId}/reviews`
      );

      if (updated.ok) {
        const updatedData = await updated.json();

        setReviews((current) => ({
          ...current,
          [doctorId]: updatedData,
        }));
      }

      // Refresh doctor ratings.
      const params = new URLSearchParams({
        clinicId: id,
        page: "1",
        pageSize: "50",
      });

      const doctorsResponse = await fetch(`${API}/doctors?${params}`);

      if (doctorsResponse.ok) {
        const doctorsData = await doctorsResponse.json();

        setDoctors(
          Array.isArray(doctorsData)
            ? doctorsData
            : doctorsData?.items ?? doctorsData?.Items ?? []
        );
      }
    } catch (err) {
      setReviewMessages((current) => ({
        ...current,
        [doctorId]: err.message || "Ошибка отправки отзыва.",
      }));
    } finally {
      setReviewSubmitting(null);
    }
  }

  // Normalize service fields
const getServiceName = (service) =>
  service.name ?? service.Name ?? "";

const getServiceDescription = (service) =>
  service.description ?? service.Description ?? "";

const getServicePrice = (service) =>
  Number(service.price ?? service.Price ?? 0);

// Filter and sort services
const filteredServices = services
  .filter((service) => {
    const search = serviceSearch.toLowerCase().trim();

    const matchesSearch =
      !search ||
      getServiceName(service).toLowerCase().includes(search) ||
      getServiceDescription(service).toLowerCase().includes(search);

    const price = getServicePrice(service);

    const matchesMin =
      minServicePrice === "" || price >= Number(minServicePrice);

    const matchesMax =
      maxServicePrice === "" || price <= Number(maxServicePrice);

    return matchesSearch && matchesMin && matchesMax;
  })
  .sort((a, b) => {
    if (serviceSort === "name") {
      return getServiceName(a).localeCompare(getServiceName(b));
    }

    if (serviceSort === "priceAsc") {
      return getServicePrice(a) - getServicePrice(b);
    }

    if (serviceSort === "priceDesc") {
      return getServicePrice(b) - getServicePrice(a);
    }

    return 0;
  });

  // Get specialties from loaded doctors
  const getDoctorSpecialties = (doctor) => {
    const items = doctor.specialties ?? doctor.Specialties ?? [];

    return items
      .map((item) =>
        typeof item === "string"
          ? item
          : item?.name ?? item?.Name ?? ""
      )
      .filter(Boolean);
  };

  const specialtyOptions = [
    ...new Set(doctors.flatMap(getDoctorSpecialties)),
  ].sort((a, b) => a.localeCompare(b));

  // Filter doctors
  const filteredDoctors = doctors.filter((doctor) => {
    const fullName = doctor.fullName ?? doctor.FullName ?? "";
    const specialties = getDoctorSpecialties(doctor);

    const search = doctorSearch.toLowerCase().trim();

    const matchesSearch =
      !search ||
      fullName.toLowerCase().includes(search) ||
      specialties.some((specialty) =>
        specialty.toLowerCase().includes(search)
      );

    const matchesSpecialty =
      !doctorSpecialty ||
      specialties.some(
        (specialty) =>
          specialty.toLowerCase() === doctorSpecialty.toLowerCase()
      );

    return matchesSearch && matchesSpecialty;
  });

  return (
    <main className="min-h-screen bg-[#f5f7fa] text-slate-800">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <Link
          to="/clinics"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-cyan-700"
        >
          <span aria-hidden="true">←</span>
          Все клиники
        </Link>

        {loading && (
          <div className="mt-8 animate-pulse space-y-6">
            <div className="h-72 rounded-3xl bg-slate-200 sm:h-96" />
            <div className="h-8 w-2/3 rounded-lg bg-slate-200" />
            <div className="h-24 rounded-2xl bg-slate-200" />
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-red-200 bg-white p-6"
          >
            <p className="font-semibold text-red-700">
              Не удалось открыть клинику
            </p>
            <p className="mt-2 text-sm text-slate-600">{error}</p>
            <Link
              to="/clinics"
              className="mt-5 inline-flex rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
            >
              Вернуться к клиникам
            </Link>
          </div>
        )}

        {!loading && !error && clinic && (
          <>
            {/* Hero */}
            <section className="relative mt-7 overflow-hidden rounded-[2rem] bg-[#123b50]">
              {photo ? (
                <img
                  src={photo}
                  alt={name}
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : null}

              <div className="absolute inset-0 bg-gradient-to-r from-[#092c40]/95 via-[#092c40]/70 to-[#092c40]/15" />

              <div className="relative flex min-h-[340px] items-end px-6 py-9 sm:min-h-[410px] sm:px-10 sm:py-12 lg:px-14">
                <div className="max-w-2xl">
                  <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                    {name}
                  </h1>

                  <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-slate-200 sm:text-base">
                    <span aria-hidden="true">⌖</span>
                    <span>
                      {[city, address].filter(Boolean).join(", ") ||
                        "Адрес уточняется"}
                    </span>
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      to="/search"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 py-3.5 text-sm font-bold text-[#092c40] shadow-lg transition hover:bg-cyan-300"
                    >
                      Найти врача
                      <span aria-hidden="true">↗</span>
                    </Link>

                    {phone && (
                      <a
                        href={`tel:${phone}`}
                        className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                      >
                        Позвонить
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {role === "clinicmanager" &&
              patient?.managedClinicId === clinic.id &&
              clinic.id === Number(id) && (
                <ProfilePhotoForm
                  key={clinic.id}
                  endpoint={`/clinics/${clinic.id}/photo`}
                  photoUrl={photo}
                  onSaved={(photoUrl) =>
                    setClinic((current) =>
                      current?.id === clinic.id
                        ? { ...current, photoUrl, PhotoUrl: photoUrl }
                        : current
                    )
                  }
                />
              )}

            {/* Main content */}

            <div className="mt-10 space-y-12">

              {/* Contact information - horizontal header */}
              <section className="grid gap-6 rounded-2xl bg-slate-50 p-6 sm:grid-cols-2 lg:grid-cols-3 lg:items-center lg:px-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                    Location
                  </p>
                  <div className="mt-3 flex items-start gap-3">
                    <icon name="map-pin" size="xl" color="secondary" />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {address || "Адрес не указан"}
                      </p>
                      {city && (
                        <p className="mt-1 text-sm text-slate-500">{city}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="lg:border-l lg:border-slate-200 lg:pl-8">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                    Contact
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <icon name="phone" size="xl" color="secondary" />
                    {phone ? (
                      <a
                        href={`tel:${phone}`}
                        className="text-sm font-semibold text-slate-800 hover:text-cyan-700"
                      >
                        {phone}
                      </a>
                    ) : (
                      <span className="text-sm text-slate-500">Телефон не указан</span>
                    )}
                  </div>
                </div>

                <div className="lg:border-l lg:border-slate-200 lg:pl-8">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                    Medical services
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <icon name="stethoscope" size="xl" color="secondary" />
                    <p className="text-sm font-semibold text-slate-800">
                      {services.length} доступных услуг
                    </p>
                  </div>
                </div>
              </section>

              {/* Services - full-width catalogue */}
              <section>
                <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    
                    <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                      Услуги клиники
                    </h2>
                  </div>

                  <span className="text-sm text-slate-400">
                    Всего {services.length} услуг
                  </span>
                </div>

                {/* Services filters */}
                <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <input
                      type="text"
                      value={serviceSearch}
                      onChange={(e) => setServiceSearch(e.target.value)}
                      placeholder="Поиск услуги..."
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    />

                    <input
                      type="number"
                      min="0"
                      value={minServicePrice}
                      onChange={(e) => setMinServicePrice(e.target.value)}
                      placeholder="Цена от (₸)"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    />

                    <input
                      type="number"
                      min="0"
                      value={maxServicePrice}
                      onChange={(e) => setMaxServicePrice(e.target.value)}
                      placeholder="Цена до (₸)"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                    />

                    <select
                      value={serviceSort}
                      onChange={(e) => setServiceSort(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-cyan-500"
                    >
                      <option value="default">Сортировка</option>
                      <option value="name">По названию</option>
                      <option value="priceAsc">Сначала дешевле</option>
                      <option value="priceDesc">Сначала дороже</option>
                    </select>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-slate-500">
                      Найдено услуг:{" "}
                      <span className="font-semibold text-slate-800">
                        {filteredServices.length}
                      </span>
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setServiceSearch("");
                        setMinServicePrice("");
                        setMaxServicePrice("");
                        setServiceSort("default");
                      }}
                      className="text-sm font-semibold text-cyan-700 transition hover:text-cyan-900"
                    >
                      Сбросить фильтры
                    </button>
                  </div>
                </div>

                
                {services.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center">
                    <icon name="stethoscope" size="2xl" color="secondary" />
                    <p className="mt-3 font-semibold text-slate-800">
                      Услуги пока не добавлены
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Информация появится здесь после добавления услуг клиникой.
                    </p>
                  </div>
                ) : filteredServices.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center">
                    <p className="font-semibold text-slate-800">
                      Услуги не найдены
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      Попробуйте изменить параметры поиска.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredServices.map((service, index) => (
                      <article
                        key={service.id ?? service.Id}
                        className="group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-cyan-200 hover:shadow-xl hover:shadow-slate-200/60"
                      >
                        <div className="absolute right-5 top-4 text-4xl font-bold text-slate-100 transition group-hover:text-cyan-50">
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div className="relative">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-800">
                            <icon name="activity" size="lg" />
                          </div>

                          <h3 className="mt-5 pr-8 text-base font-bold text-slate-900">
                            {service.name ?? service.Name}
                          </h3>

                          {(service.description ?? service.Description) && (
                            <p className="mt-2 text-sm leading-6 text-slate-500">
                              {service.description ?? service.Description}
                            </p>
                          )}
                        </div>

                        <div className="mt-6 flex items-end justify-between border-t border-slate-100 pt-4">
                          <div>
                            <p className="text-xs text-slate-400">Стоимость</p>
                            <p className="mt-1 text-lg font-bold text-slate-900">
                              {Number(service.price ?? service.Price).toLocaleString()} ₸
                            </p>
                          </div>

                          <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <icon name="clock" size="xs" />
                            {service.durationMinutes ?? service.DurationMinutes} мин.
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

              </section>

              {/* Booking banner - full width */}
              <section className="relative overflow-hidden rounded-3xl bg-[#123b50] px-7 py-9 text-white sm:px-10 sm:py-11">
                <div className="absolute -right-12 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />
                <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
                  <div className="max-w-xl">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
                      Your health matters
                    </p>
                    <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                      Найдите подходящего специалиста
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-white/70">
                      Изучите профили врачей, их опыт и стоимость консультаций.
                      Выберите специалиста для следующего визита.
                    </p>
                  </div>

                  <Link
                    to="/search"
                    className="inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-bold text-[#123b50] transition hover:bg-cyan-50"
                  >
                    Найти врача
                    <icon name="arrow-right" size="sm" />
                  </Link>
                </div>
              </section>

            </div>



            {/* Doctors */}
            <section className="mt-14">
              <div className="mb-7">
                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  Врачи
                </h2>
              </div>

              {/* Doctor specialty filters */}
              {!doctorsLoading && !doctorsError && doctors.length > 0 && (
                <div className="mt-9 mb-7">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#89958a]">
                      Специализация
                    </p>

                    {(doctorSearch || doctorSpecialty !== "") && (
                      <button
                        type="button"
                        onClick={() => {
                          setDoctorSearch("");
                          setDoctorSpecialty("");
                        }}
                        className="text-xs font-medium text-[#789b7e] hover:text-[#183d32]"
                      >
                        Сбросить всё ↗
                      </button>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {["Все", ...specialtyOptions].map((item) => {
                      const selected =
                        item === "Все"
                          ? doctorSpecialty === ""
                          : doctorSpecialty === item;

                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setDoctorSpecialty(item === "Все" ? "" : item)}
                          aria-pressed={selected}
                          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition duration-200 ${
                            selected
                              ? "border-[#244d3b] bg-[#244d3b] text-white"
                              : "border-[#e1e8df] bg-transparent text-[#68776b] hover:border-[#9bb8a0] hover:bg-white"
                          }`}
                        >
                          <span className="text-base">
                            {item === "Все" ? "✳" : "⚕"}
                          </span>
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {doctorsLoading ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Загружаем врачей...
                </div>
              ) : doctorsError ? (
                <div role="alert" className="rounded-2xl bg-red-50 p-5 text-sm text-red-700">
                  {doctorsError}
                </div>
              ) : doctors.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 px-6 py-10 text-center">
                  <span className="text-3xl">👨‍⚕️</span>
                  <h3 className="mt-3 font-semibold text-slate-900">
                    Пока нет доступных врачей
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Врачи этой клиники появятся здесь после подтверждения их профилей.
                  </p>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {doctors.map((doctor) => {
                    const doctorId = doctor.id;

                    const specialties = (doctor.specialties || [])
                      .map((item) =>
                        typeof item === "string" ? item : item.name
                      )
                      .filter(Boolean);

                    return (
                      <article
                        key={doctorId}
                        className="group rounded-2xl border border-slate-100 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-cyan-100 hover:shadow-lg hover:shadow-cyan-900/5"
                      >
                        <div className="flex items-start gap-4">
                          {doctor.photoUrl ? (
                            <img
                              src={doctor.photoUrl}
                              alt={doctor.fullName}
                              className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                            />
                          ) : (
                            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-cyan-50 text-2xl font-bold text-cyan-700">
                              {(doctor.fullName || "D").charAt(0)}
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-bold text-slate-900">
                              {doctor.fullName}
                            </h3>
                            <p className="mt-1 text-sm text-cyan-700">
                              {specialties.join(", ") || "Medical Specialist"}
                            </p>
                            <p className="mt-2 text-xs text-slate-400">
                              {doctor.experienceYears ?? 0} лет опыта
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                          <div>
                            <p className="text-xs text-slate-400">
                              Стоимость консультации
                            </p>
                            <p className="mt-1 font-bold text-slate-900">
                              {doctor.consultationPrice != null
                                ? `${Number(doctor.consultationPrice).toLocaleString()} ₸`
                                : "Не указана"}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-xs text-slate-400">Рейтинг</p>
                            <p className="mt-1 font-bold text-amber-500">
                              ★ {Number(doctor.averageRating || 0).toFixed(1)}
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/doctor/${doctorId}`}
                          className="mt-5 flex w-full items-center justify-center rounded-xl bg-[#123b50] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#19556c]"
                        >
                          Посмотреть профиль врача →
                        </Link>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

          </>
        )}
      </div>
    </main>
  );
}
