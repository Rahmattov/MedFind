
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import DoctorPreview from "../components/DoctorPreview";
import { formatSpecialtyName } from "./doctorSearchUtils";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5195/api"
).replace(/\/$/, "");

const specialtyNames = {
  Therapist: "Терапевт",
  Cardiologist: "Кардиолог",
  Dermatologist: "Дерматолог",
  Neurologist: "Невролог",
  Pediatrician: "Педиатр",
};

const specialtyIcons = {
  "Все": "✳",
  "Терапевт": "◉",
  "Кардиолог": "♡",
  "Дерматолог": "✧",
  "Невролог": "⌘",
  "Педиатр": "☼",
};

function normalizeDoctor(doctor) {
  const specialty =
    doctor.specialties
      ?.map((item) => specialtyNames[item.name] || item.name)
      .join(", ") || "Специальность не указана";

  return {
    id: doctor.id,
    name: doctor.fullName,
    rating: doctor.averageRating ?? 0,
    price: doctor.consultationPrice ?? 0,
    specialty,
    experience: doctor.experienceYears ?? 0,
    clinic: doctor.clinics?.[0]?.name || "Клиника не указана",
    photoUrl: doctor.photoUrl || doctor.PhotoUrl,
  };
}

export default function DoctorSearch() {
  const { t, i18n } = useTranslation();
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("Все");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDoctors() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/doctors`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        const items = Array.isArray(data)
          ? data
          : Array.isArray(data.items)
            ? data.items
            : [];

        if (!controller.signal.aborted) {
          setDoctors(items.map(normalizeDoctor));
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            "Не удалось загрузить врачей. Убедитесь, что backend запущен."
          );
          console.error("Failed to load doctors:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDoctors();

    return () => controller.abort();
  }, [retry]);

  const specialties = useMemo(
    () => [
      "Все",
      ...new Set(
        doctors.flatMap((doctor) =>
          doctor.specialty
            .split(",")
            .map((item) => item.trim())
            .filter(
              (item) =>
                item && item !== "Специальность не указана"
            )
        )
      ),
    ],
    [doctors]
  );

  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("ru");

    return doctors.filter((doctor) => {
      const matchesSearch = [
        doctor.name,
        doctor.specialty,
        doctor.clinic,
      ].some((value) =>
        value?.toLocaleLowerCase("ru").includes(query)
      );

      const matchesSpecialty =
        specialty === "Все" ||
        doctor.specialty.split(",").some(
          (item) => item.trim() === specialty
        );

      return matchesSearch && matchesSpecialty;
    });
  }, [doctors, search, specialty]);

  function resetFilters() {
    setSearch("");
    setSpecialty("Все");
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f8f5] pb-20">
      <section className="mx-auto w-full max-w-[1400px] px-4 pt-8 sm:px-6 lg:px-10">

        {/* Editorial Hero */}
        <div className="relative grid min-h-[490px] items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">

          {/* Decorative background */}
          <div className="pointer-events-none absolute -left-40 top-10 h-80 w-80 rounded-full border border-[#dce7dc]" />
          <div className="pointer-events-none absolute -left-28 top-22 h-56 w-56 rounded-full border border-[#dce7dc]" />

          {/* Text */}
          <div className="relative z-10 py-10 lg:py-16">
            <h2 className="mt-8 max-w-2xl font-display text-[3.3rem] font-semibold leading-[1.04] tracking-[-0.055em] text-[#183d32] sm:text-6xl lg:text-[5.3rem]">
              {t("doctorSearch.heroTitle1")}
              <span className="relative mt-2 block text-[#789b7e]">
                {t("doctorSearch.heroTitle2")}
                <svg
                  viewBox="0 0 340 16"
                  fill="none"
                  className="mt-2 w-56 sm:w-72"
                  aria-hidden="true"
                >
                  <path
                    d="M3 11C89 2 216 1 337 8"
                    stroke="#b3c9b5"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>

            <p className="mt-8 max-w-md text-sm leading-8 text-[#6d7c70] sm:text-base">
              {t("doctorSearch.heroSubtitle")}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <a
                href="#doctor-list"
                className="group inline-flex items-center justify-center rounded-full bg-[#244d3b] px-7 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-[#183d32]"
              >
                {t("findDoctor")}
              </a>

              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  <div className="h-9 w-9 rounded-full border-2 border-[#f7f8f5] bg-[#d8e6da]" />
                  <div className="h-9 w-9 rounded-full border-2 border-[#f7f8f5] bg-[#b9cbbd]" />
                  <div className="h-9 w-9 rounded-full border-2 border-[#f7f8f5] bg-[#91ae99]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#183d32]">
                    {doctors.length}+
                  </p>
                  <p className="text-[11px] text-[#89958a]">
                    {t("doctorSearch.specialistsCount")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Image composition */}
          <div className="relative mx-auto w-full max-w-[570px] py-8 lg:py-12">
            <div className="absolute right-4 top-0 h-64 w-64 rounded-full bg-[#e4ece1] sm:h-80 sm:w-80" />

            <div className="absolute right-0 top-12 h-72 w-72 rounded-full border border-[#cbdacb] sm:h-96 sm:w-96" />

            <div className="relative z-10 ml-auto w-[88%] overflow-hidden rounded-t-[48%] rounded-b-[2rem] bg-[#e5ede5]">
              <img
                src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=1200&q=85"
                alt="Врач в медицинской клинике"
                className="h-[350px] w-full object-cover object-center sm:h-[440px] lg:h-[480px]"
              />
            </div>

            {/* Floating card */}
            <div className="absolute bottom-3 left-0 z-20 max-w-[230px] rounded-2xl border border-white/80 bg-white/95 p-4 shadow-[0_15px_50px_rgba(24,61,50,0.12)] backdrop-blur-md sm:bottom-8 sm:left-2 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf4ee] text-xl text-[#54866b]">
                  ✳
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#183d32]">
                    {t("doctorSearch.floatingTitle")}
                  </p>
                  <p className="mt-1 text-[11px] text-[#89958a]">
                    {t("doctorSearch.floatingSubtitle")}
                  </p>
                </div>
              </div>
            </div>

            <span className="absolute bottom-0 right-2 z-20 hidden text-[10px] font-semibold uppercase tracking-[0.3em] text-[#789b7e] sm:block">
              CARE · TRUST · HEALTH
            </span>
          </div>
        </div>

        {/* Search area */}
        <div id="doctor-list" className="relative mt-16 scroll-mt-24 lg:mt-24">

          <div className="flex flex-col justify-between gap-5 border-b border-[#e1e8df] pb-7 sm:flex-row sm:items-end">
            <div>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#183d32] sm:text-4xl">
                {t("doctorSearch.sectionTitle")}
              </h2>
            </div>

            {!loading && !error && (
              <p className="text-sm text-[#89958a]">
                {t("doctorSearch.foundCount")}{" "}
                <span className="font-semibold text-[#244d3b]">
                  {filteredDoctors.length}
                </span>{" "}
                {t("doctorSearch.ofCount")} {doctors.length}
              </p>
            )}
          </div>

          {/* Search bar */}
          <div className="mt-7 flex max-w-3xl items-center gap-4 rounded-2xl border border-[#e2e9e1] bg-white p-2 pl-5 shadow-[0_8px_30px_rgba(24,61,50,0.035)] transition focus-within:border-[#9bb8a0] focus-within:shadow-[0_8px_30px_rgba(24,61,50,0.08)]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-5 w-5 shrink-0 text-[#789b7e]"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("doctorSearch.searchPlaceholder")}
              className="min-w-0 flex-1 bg-transparent py-3 text-sm text-[#183d32] outline-none placeholder:text-[#a6b0a6]"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="rounded-xl px-3 py-2 text-xs font-semibold text-[#789b7e] transition hover:bg-[#edf4ee]"
              >
                {t("doctorSearch.clear")}
              </button>
            )}
          </div>

          {/* Specialty filters */}
          {!loading && !error && doctors.length > 0 && (
            <div className="mt-9">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#89958a]">
                  {t("doctorSearch.specialtiesTitle")}
                </p>

                {(search || specialty !== "Все") && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-medium text-[#789b7e] hover:text-[#183d32]"
                  >
                    {t("doctorSearch.resetFilters")} ↗
                  </button>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {specialties.map((item) => {
                  const selected = specialty === item;
                  const label =
                    item === "Все"
                      ? t("doctorSearch.allSpecialties")
                      : formatSpecialtyName(item, item, i18n.language);

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setSpecialty(item)}
                      aria-pressed={selected}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition duration-200 ${
                        selected
                          ? "border-[#244d3b] bg-[#244d3b] text-white"
                          : "border-[#e1e8df] bg-transparent text-[#68776b] hover:border-[#9bb8a0] hover:bg-white"
                      }`}
                    >
                      <span className="text-base">
                        {specialtyIcons[item] || "✳"}
                      </span>
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-3xl bg-white"
              >
                <div className="h-56 bg-[#e6ede5]" />
                <div className="space-y-4 p-5">
                  <div className="h-3 w-24 rounded bg-slate-200" />
                  <div className="h-5 w-3/4 rounded bg-slate-200" />
                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                  <div className="h-16 rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div
            role="alert"
            className="mt-10 rounded-3xl border border-[#eadbd6] bg-white p-8 text-center"
          >
            <div className="text-3xl text-[#a56d5b]">!</div>

            <h3 className="mt-4 text-lg font-semibold text-[#183d32]">
              {t("doctorSearch.loadErrorTitle")}
            </h3>

            <p className="mt-2 text-sm text-[#89958a]">{t("doctorSearch.loadErrorText")}</p>

            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-6 rounded-full bg-[#244d3b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#183d32]"
            >
              {t("doctorSearch.tryAgain")}
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && filteredDoctors.length === 0 && (
          <div className="mt-10 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e8efe7] text-3xl text-[#789b7e]">
              ✳
            </div>

            <h3 className="mt-6 font-display text-2xl font-semibold text-[#183d32]">
              {doctors.length === 0
                ? t("doctorSearch.emptyNoDoctorsTitle")
                : t("doctorSearch.emptyNotFoundTitle")}
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#89958a]">
              {doctors.length === 0
                ? t("doctorSearch.emptyNoDoctorsText")
                : t("doctorSearch.emptyNotFoundText")}
            </p>

            {(search || specialty !== "Все") && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-full border border-[#cbdacb] px-6 py-3 text-sm font-semibold text-[#244d3b] transition hover:bg-white"
              >
                {t("doctorSearch.showAllDoctors")}
              </button>
            )}
          </div>
        )}

        {/* Doctors */}
        {!loading && !error && filteredDoctors.length > 0 && (
          <>
            <div className="mt-10 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDoctors.map((doctor) => (
                <DoctorPreview key={doctor.id} doctor={doctor} />
              ))}
            </div>
          </>
        )}

        {/* Footer note */}
        <div className="mt-20 flex flex-col items-center justify-between gap-3 border-t border-[#e1e8df] pt-7 sm:flex-row">
          <p className="text-xs tracking-wide text-[#9aa59a]">
            MEDFIND © Medical care, made simpler.
          </p>
          <p className="text-xs text-[#9aa59a]">
            CARE · TRUST · HEALTH
          </p>
        </div>
      </section>
    </main>
  );
}
