
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatSpecialtyName, getExperienceYearsLabel } from "./doctorSearchUtils";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5195/api"
).replace(/\/$/, "");

const specialties = [
  {
    name: "Кардиолог",
    icon: "♡",
    description: "Сердце и сосуды",
    color: "bg-[#fff0f2]",
    iconColor: "bg-[#ffd8df] text-[#c43d5b]",
    query: "Cardiologist",
  },
  {
    name: "Терапевт",
    icon: "+",
    description: "Общее здоровье",
    color: "bg-[#eaf7f3]",
    iconColor: "bg-[#c9eee4] text-[#087c76]",
    query: "Therapist",
  },
  {
    name: "Дерматолог",
    icon: "✳",
    description: "Кожа и её здоровье",
    color: "bg-[#f2efff]",
    iconColor: "bg-[#ddd3ff] text-[#6848c7]",
    query: "Dermatologist",
  },
  {
    name: "Педиатр",
    icon: "♧",
    description: "Здоровье детей",
    color: "bg-[#fff6e6]",
    iconColor: "bg-[#ffe2a6] text-[#a65c12]",
    query: "Pediatrician",
  },
];

function normalizeDoctor(doctor) {
  const rawSpecialty =
    doctor.specialties?.map((item) => item.name).join(", ") ??
    doctor.specialty ??
    "";

  return {
    id: doctor.id,
    name: doctor.fullName || doctor.name || "Врач",
    specialty: formatSpecialtyName(rawSpecialty, "Специалист"),
    rating: doctor.averageRating ?? doctor.rating ?? 0,
    price: doctor.consultationPrice ?? doctor.price ?? 0,
    experience: doctor.experienceYears ?? doctor.experience ?? 0,
    clinic: doctor.clinics?.[0]?.name || doctor.clinic || "",
    photoUrl: doctor.photoUrl || doctor.PhotoUrl || "",
  };
}

export default function Home() {
  const { t } = useTranslation();

  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [clinics, setClinics] = useState([]);
  const [clinicsLoading, setClinicsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDoctors() {
      try {
        const response = await fetch(`${API_BASE_URL}/doctors`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Ошибка загрузки врачей: ${response.status}`);
        }

        const data = await response.json();
        const items = Array.isArray(data) ? data : data?.items ?? [];

        setFeatured(items.map(normalizeDoctor).slice(0, 4));
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Не удалось загрузить врачей.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadDoctors();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadClinics() {
      try {
        const response = await fetch(`${API_BASE_URL}/clinics`, {
          signal: controller.signal,
        });

        if (!response.ok) throw new Error("Не удалось загрузить клиники");

        const data = await response.json();
        const items = Array.isArray(data) ? data : data?.items ?? [];

        setClinics(items.slice(0, 4));
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Ошибка загрузки клиник:", err);
        }
      } finally {
        if (!controller.signal.aborted) setClinicsLoading(false);
      }
    }

    loadClinics();
    return () => controller.abort();
  }, []);

  return (
    <main className="mb-12 overflow-hidden bg-[#fffefa] text-[#122d43]">
      {/* Hero */}
      <section className="relative border-b border-[#edf0ed]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-7 pb-16 sm:px-8 sm:pb-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-4 lg:pb-24">
         <div className="relative z-10">
            <h1 className="mt-7 max-w-3xl font-display text-5xl font-semibold leading-[1.08] tracking-[-0.045em] text-[#122d43] sm:text-6xl lg:text-7xl">
              {t("homePage.heroTitle1")}{" "}
              <span className="mt-1 block text-[#087b78]">
                {t("homePage.heroTitle2")}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-[#637587] sm:text-lg">
              {t("homePage.heroSubtitle")}
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
            <div className="absolute left-[8%] top-[8%] h-[75%] w-[80%] rounded-full bg-[#e2f5f0]" />
            <div className="absolute right-[5%] top-[18%] h-24 w-24 rounded-full bg-[#d6e9fa]" />
            <div className="absolute bottom-[8%] left-[1%] h-20 w-20 rounded-full bg-[#f9e8d4]" />

            <div className="relative flex min-h-[380px] items-center justify-center sm:min-h-[490px]">
              <img
                src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1000&q=85"
                alt="Врач в медицинском халате"
                className="relative z-10 h-[370px] w-[78%] rounded-[48%_48%_24px_24px] object-cover object-top shadow-[0_24px_70px_rgba(18,45,67,0.12)] sm:h-[470px]"
              />

              <div className="absolute bottom-8 left-0 z-20 max-w-[220px] rounded-2xl border border-white/80 bg-white/95 p-4 shadow-xl backdrop-blur">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e2f5f0] text-xl text-[#087b78]">
                    ♡
                  </div>
                  <div>
                    <p className="text-xs text-[#718092]">{t("homePage.badgeHealth")}</p>
                    <p className="mt-1 text-sm font-semibold text-[#122d43]">
                      {t("homePage.badgeSafeHands")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute right-0 top-10 z-20 max-w-[145px] rotate-3 rounded-2xl border border-white bg-white/95 p-4 shadow-lg sm:right-1">
                <p className="text-sm font-semibold leading-5 text-[#087b78]">
                  {t("homePage.badgeFindSpec")}
                </p>
                <p className="mt-2 text-xs leading-5 text-[#718092]">
                  {t("homePage.badgeSimple")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[#edf0ed] bg-white/70">
          <div className="mx-auto grid max-w-7xl gap-5 px-5 py-6 sm:grid-cols-3 sm:px-8">
            {[
              ["01", t("homePage.step1Title"), t("homePage.step1Desc")],
              ["02", t("homePage.step2Title"), t("homePage.step2Desc")],
              ["03", t("homePage.step3Title"), t("homePage.step3Desc")],
            ].map(([number, title, description]) => (
              <div key={number} className="flex items-center gap-4">
                <span className="font-display text-2xl text-[#087b78]/60">
                  {number}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#122d43]">
                    {title}
                  </p>
                  <p className="mt-1 text-sm text-[#718092]">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 sm:pt-20">
        <div className="rounded-3xl bg-[#122d43] p-7 text-white sm:p-10">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">
            {t("homePage.howWorksTitle")}
          </h2>

          <ol className="mt-7 grid gap-6 sm:grid-cols-3">
            {[
              [t("homePage.howWork1Title"), t("homePage.howWork1Desc")],
              [t("homePage.howWork2Title"), t("homePage.howWork2Desc")],
              [t("homePage.howWork3Title"), t("homePage.howWork3Desc")],
            ].map(([title, text]) => (
              <li key={title} className="border-t border-white/25 pt-4">
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/80">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CatalogIntro title={t("homePage.introDoctorTitle")}>
        {t("homePage.introDoctorDesc")}
      </CatalogIntro>

      {/* Doctors */}
      <section
        id="featured-doctors"
        className="mx-auto max-w-7xl scroll-mt-8 px-5 pt-20 sm:px-8 sm:pt-24"
      >
        <SectionTitle
          title={t("doctors")}
          description={t("homePage.doctorsDesc")}
          link="/search"
          linkText={t("homePage.allDoctors")}
        />

        <div className="mt-8">
          {loading ? (
            <LoadingGrid />
          ) : error ? (
            <div
              role="alert"
              className="rounded-3xl border border-red-100 bg-white p-8 text-center"
            >
              <p className="font-semibold text-red-700">
                {t("doctorSearch.loadErrorTitle")}
              </p>
              <p className="mt-2 text-sm text-[#718092]">{error}</p>
            </div>
          ) : featured.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {featured.map((doctor) => (
                <DoctorPreview key={doctor.id} doctor={doctor} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Врачи скоро появятся"
              description="Перейдите в поиск, чтобы посмотреть доступных специалистов."
              link="/search"
              linkText="Перейти к поиску"
            />
          )}
        </div>
      </section>
      
      <CatalogIntro title={t("homePage.introClinicTitle")}>
        {t("homePage.introClinicDesc")}
      </CatalogIntro>

      {/* Clinics */}
      <section
        id="featured-clinics"
        className="mt-20 bg-[#f0f7f4] py-20 sm:mt-24 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionTitle
            title={t("clinics")}
            description={t("homePage.clinicsDesc")}
            link="/clinics"
            linkText={t("homePage.allClinics")}
          />

          <div className="mt-8">
            {clinicsLoading ? (
              <LoadingGrid />
            ) : clinics.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {clinics.map((clinic) => (
                  <ClinicCard
                    key={clinic.id}
                    clinic={clinic}
                    fallbackName={t("homePage.clinicFallback")}
                    detailsLabel={t("homePage.clinicDetailsLabel")}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Клиники скоро появятся"
                description="Посмотрите страницу всех медицинских учреждений."
                link="/clinics"
                linkText={t("homePage.allClinics")}
              />
            )}
          </div>
        </div>
      </section>


      <CatalogIntro title={t("homePage.introPharmacyTitle")}>
        {t("homePage.introPharmacyDesc")}
      </CatalogIntro>

      <PharmacySection />



      {/* How it works */}
    </main>
  );
}

function PharmacySection() {
  const { t } = useTranslation();
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPharmacies() {
      try {
        const response = await fetch(`${API_BASE_URL}/pharmacies`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Pharmacy request failed: ${response.status}`);
        }

        const data = await response.json();
        const items = Array.isArray(data) ? data : data?.items ?? [];

        if (!controller.signal.aborted) {
          setPharmacies(items.slice(0, 4));
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadPharmacies();
    return () => controller.abort();
  }, []);

  return (
    <section
      id="featured-pharmacies"
      className="mx-auto max-w-7xl scroll-mt-8 px-5 pt-20 sm:px-8 sm:pt-24"
    >
      <SectionTitle
        title={t("pharmacies")}
        description={t("homePage.pharmaciesDesc")}
        link="/pharmacies"
        linkText={t("homePage.allPharmacies")}
      />

      <div className="mt-8">
        {loading ? (
          <LoadingGrid />
        ) : error || pharmacies.length === 0 ? (
          <p
            role={error ? "alert" : undefined}
            className="rounded-2xl border border-[#e8eeeb] bg-white p-6 text-sm text-[#637587]"
          >
            {error
              ? t("homePage.pharmaciesLoadError")
              : t("homePage.pharmaciesEmpty")}
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {pharmacies.map((pharmacy) => (
              <ClinicCard
                key={pharmacy.id}
                clinic={pharmacy}
                to={`/pharmacies/${pharmacy.id}`}
                fallbackName={t("homePage.pharmacyFallback")}
                detailsLabel={t("homePage.pharmacyDetails")}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function CatalogIntro({ title, children }) {
  return (
    <section className="mx-auto mt-16 max-w-7xl px-5 sm:px-8">
      <div className="flex min-h-56 flex-col justify-center border-l-4 border-[#087b78] bg-[#eaf7f3] px-6 py-10 sm:px-10 sm:py-14">
        <h2 className="max-w-2xl font-display text-3xl font-semibold tracking-tight text-[#122d43] sm:text-5xl">
          {title}
        </h2>
        <p className="mt-4 max-w-xl leading-7 text-[#435b6d]">
          {children}
        </p>
      </div>
    </section>
  );
}


function SectionTitle({ eyebrow, title, description, link, linkText }) {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#087b78]">
          {eyebrow}
        </p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#122d43] sm:text-4xl">
          {title}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#718092] sm:text-base">
          {description}
        </p>
      </div>

      <Link
        to={link}
        className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#087b78] transition hover:text-[#064f52]"
      >
        {linkText} <span>↗</span>
      </Link>
    </div>
  );
}

function DoctorPreview({ doctor }) {
  const { t, i18n } = useTranslation();
  const rating = Number(doctor.rating);
  const price = Number(doctor.price);
  const hasPhoto = Boolean(doctor.photoUrl);

  return (
    <article className="group overflow-hidden rounded-[1.6rem] border border-[#e8eeeb] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#cbded7] hover:shadow-[0_18px_45px_rgba(18,45,67,0.09)]">
      <Link
        to={`/doctor/${doctor.id}`}
        className="relative block h-52 overflow-hidden bg-[#e9f4f0]"
      >
        {hasPhoto ? (
          <img
            src={doctor.photoUrl}
            alt={doctor.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-3xl font-semibold text-[#087b78] shadow-sm">
              {initials(doctor.name)}
            </div>
          </div>
        )}

        <div className="absolute bottom-3 left-3 rounded-full border border-white/80 bg-white/95 px-3 py-1.5 text-xs font-bold text-[#176d62] shadow-sm">
          ★ {Number.isFinite(rating) && rating > 0 ? rating.toFixed(1) : t("homePage.newBadge")}
        </div>
      </Link>

      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#087b78]">
          {formatSpecialtyName(doctor.specialty, doctor.specialty, i18n.language)}
        </p>
        <h3 className="mt-2 line-clamp-2 min-h-12 font-display text-lg font-semibold leading-6 text-[#122d43]">
          {doctor.name}
        </h3>

        <div className="mt-4 space-y-3 text-sm text-[#718092]">
          <div className="flex items-center gap-2">
            <span className="text-[#087b78]">◷</span>
            <span>
              {t("homePage.experiencePrefix")} {doctor.experience || 0}{" "}
              {getExperienceYearsLabel(doctor.experience, i18n.language)}
            </span>
          </div>

          {doctor.clinic && (
            <div className="flex items-start gap-2">
              <span className="text-[#087b78]">⌖</span>
              <span className="line-clamp-2">{doctor.clinic}</span>
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-[#edf0ed] pt-4">
          <p className="text-xs text-[#718092]">{t("homePage.consultationPrice")}</p>
          <p className="mt-1 text-xl font-semibold text-[#122d43]">
            {Number.isFinite(price) && price > 0
              ? `${price.toLocaleString("ru-RU")} ₸`
              : t("homePage.priceTbd")}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link
            to={`/doctor/${doctor.id}`}
            className="rounded-full border border-[#cddbdc] px-2 py-3 text-center text-xs font-semibold text-[#173c50] transition hover:bg-[#f0f7f4] sm:text-sm"
          >
            {t("details")}
          </Link>
          <Link
            to={`/doctor/${doctor.id}#booking`}
            className="rounded-full bg-[#086e70] px-2 py-3 text-center text-xs font-semibold text-white transition hover:bg-[#075c5e] sm:text-sm"
          >
            {t("homePage.book")}
          </Link>
        </div>
      </div>
    </article>
  );
}

function ClinicCard({
  clinic,
  to = `/clinics/${clinic.id}`,
  fallbackName = "Медицинская клиника",
  detailsLabel = "Подробнее о клинике",
}) {
  const photoUrl = clinic.photoUrl || clinic.PhotoUrl;
  const address = clinic.address || clinic.Address;
  const city = clinic.cityName || clinic.CityName;

  return (
    <Link
      to={to}
      className="group overflow-hidden rounded-[1.5rem] border border-[#e3ebe6] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(18,45,67,0.08)]"
    >
      <div className="relative h-48 overflow-hidden bg-[#dfeee8]">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={clinic.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#e2f5f0] to-[#dbe9f7] text-5xl text-[#087b78]">
            +
          </div>
        )}

        <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg text-[#087b78] shadow-sm transition group-hover:bg-[#086e70] group-hover:text-white">
          ↗
        </span>
      </div>

      <div className="p-5">
        <h3 className="font-display text-lg font-semibold text-[#122d43]">
          {clinic.name || fallbackName}
        </h3>

        <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-[#718092]">
          <span className="text-[#087b78]">⌖</span>
          <span>{city || address || "Информация уточняется"}</span>
        </p>

        {city && address && (
          <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#718092]">
            {address}
          </p>
        )}

        <p className="mt-4 border-t border-[#edf0ed] pt-4 text-sm font-semibold text-[#087b78]">
          {detailsLabel} →
        </p>
      </div>
    </Link>
  );
}

function LoadingGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-3xl border border-[#e8eeeb] bg-white"
        >
          <div className="h-48 animate-pulse bg-[#eaf2ee]" />
          <div className="space-y-4 p-5">
            <div className="h-4 w-2/3 animate-pulse rounded bg-stone-100" />
            <div className="h-5 w-full animate-pulse rounded bg-stone-100" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-stone-100" />
            <div className="h-10 animate-pulse rounded-full bg-stone-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ title, description, link, linkText }) {
  return (
    <div className="rounded-3xl border border-dashed border-[#cddbd5] bg-white p-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf7f3] text-2xl text-[#087b78]">
        +
      </div>
      <h3 className="mt-4 font-display text-xl font-semibold text-[#122d43]">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-[#718092]">{description}</p>
      <Link
        to={link}
        className="mt-5 inline-flex rounded-full bg-[#086e70] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#075c5e]"
      >
        {linkText} ↗
      </Link>
    </div>
  );
}

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function getYearsLabel(value) {
  const number = Math.abs(Number(value) || 0);
  const lastTwo = number % 100;
  const last = number % 10;

  if (lastTwo >= 11 && lastTwo <= 14) return "лет";
  if (last === 1) return "год";
  if (last >= 2 && last <= 4) return "года";
  return "лет";
}
