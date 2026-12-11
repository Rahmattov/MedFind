
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const API = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5195/api"
).replace(/\/$/, "");

export default function Pharmacies() {
  const { t } = useTranslation();
  const [pharmacies, setPharmacies] = useState([]);
  const [cities, setCities] = useState([]);

  const [search, setSearch] = useState("");
  const [cityId, setCityId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCities() {
      try {
        const response = await fetch(`${API}/cities`);

        if (!response.ok) {
          throw new Error("Failed to load cities");
        }

        const data = await response.json();
        setCities(Array.isArray(data) ? data : data.items || []);
      } catch (err) {
        console.error("Cities loading error:", err);
      }
    }

    loadCities();
  }, []);

  useEffect(() => {
    async function loadPharmacies() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (search.trim()) {
          params.append("q", search.trim());
        }

        if (cityId) {
          params.append("cityId", cityId);
        }

        const response = await fetch(
          `${API}/pharmacies?${params.toString()}`
        );

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message ||
              data?.title ||
              "Failed to load pharmacies"
          );
        }

        setPharmacies(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
        setPharmacies([]);
      } finally {
        setLoading(false);
      }
    }

    loadPharmacies();
  }, [search, cityId]);

  return (
    <main className="min-h-screen bg-[#f7f8f5]">
      <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-4 sm:px-6 lg:px-8">

        {/* Hero Banner */}
        
        {/* Fresh Pharmacy Hero */}
        <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#e8f3f5]">
          {/* Background decorations */}
          <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-[#b9e0dc]/60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 -z-10 h-72 w-72 rounded-full bg-[#c8dce9]/70 blur-3xl" />

          <div className="grid items-center gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-2 lg:gap-12 lg:px-14 lg:py-16">
            {/* Text */}
            <div className="relative z-10">
              <h1 className="mt-7 max-w-xl text-4xl font-bold leading-[1.12] tracking-tight text-[#174d50] sm:text-5xl lg:text-6xl">
                {t("pharmaciesPage.heroTitle1")}
                <span className="mt-2 block font-serif font-normal italic text-[#35a69a]">
                  {t("pharmaciesPage.heroTitle2")}
                </span>
              </h1>

              <p className="mt-6 max-w-lg text-sm leading-7 text-[#577b7b] sm:text-base">
                {t("pharmaciesPage.heroSubtitle")}
              </p>

              <a
                href="#pharmacies-list"
                className="mt-8 inline-flex items-center justify-center rounded-full bg-[#218d83] px-7 py-4 text-center text-sm font-semibold text-white shadow-lg shadow-[#218d83]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#176f69] hover:shadow-xl"
              >
                {t("pharmaciesPage.exploreBtn")}
              </a>

            </div>

            {/* Image composition */}
            <div className="relative mx-auto w-full max-w-xl">
              <div className="relative overflow-hidden rounded-[2.5rem] rounded-bl-[7rem] shadow-2xl shadow-[#286d70]/15">
                <img
                  src="https://images.unsplash.com/photo-1576602976047-174e57a47881?w=1200&q=90"
                  alt="Modern pharmacy"
                  className="h-[290px] w-full object-cover sm:h-[370px] lg:h-[430px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#174d50]/40 via-transparent to-transparent" />
              </div>

              {/* Floating card */}
              <div className="absolute -bottom-5 left-4 right-4 rounded-2xl border border-white/70 bg-white/90 p-4 shadow-xl backdrop-blur-md sm:bottom-7 sm:left-[-2rem] sm:right-auto sm:w-64">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e2f4f0] text-2xl">
                    💊
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#174d50]">
                      {t("pharmaciesPage.floatingTitle")}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {t("pharmaciesPage.floatingSubtitle")}
                    </p>
                  </div>
                </div>
              </div>

              {/* Decorative badge */}
              <div className="absolute -right-3 -top-5 flex h-20 w-20 rotate-12 items-center justify-center rounded-full border-[6px] border-[#e8f3f5] bg-[#f5c879] text-3xl shadow-lg">
                ✚
              </div>
            </div>
          </div>
        </section>


        {/* Search and city filter */}
        <div id="pharmacies-list" className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#183d32] sm:text-3xl">
                {t("pharmaciesPage.sectionTitle")}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {t("pharmaciesPage.sectionSubtitle")}
              </p>
            </div>

            <span className="text-sm text-slate-500">
              {pharmacies.length} {t("pharmaciesPage.countSuffix")}
            </span>
          </div>

          <div className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                {t("pharmaciesPage.searchLabel")}
              </label>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("pharmaciesPage.searchPlaceholder")}
                className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none transition focus:border-[#54866b] focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                {t("pharmaciesPage.cityFilterLabel")}
              </label>

              <select
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 outline-none transition focus:border-[#54866b] focus:ring-2 focus:ring-emerald-100"
              >
                <option value="">{t("pharmaciesPage.allCities")}</option>

                {cities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Pharmacy list */}
        <div className="mt-8">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-3xl border border-slate-200 bg-white"
                >
                  <div className="h-48 animate-pulse bg-slate-200" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
                    <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
              {error}
            </div>
          ) : pharmacies.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
              <div className="text-5xl">💊</div>
              <h3 className="mt-5 text-lg font-semibold text-[#183d32]">
                {t("pharmaciesPage.emptyTitle")}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {t("pharmaciesPage.emptyText")}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pharmacies.map((pharmacy) => (
                <Link
                  key={pharmacy.id}
                  to={`/pharmacies/${pharmacy.id}`}
                  className="group block overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition duration-300 hover:-translate-y-1 hover:border-emerald-900/20 hover:shadow-[0_18px_40px_rgba(15,23,42,0.09)]"
                >
                  <div className="relative h-48 overflow-hidden bg-[#edf4ee]">
                    {pharmacy.photoUrl ? (
                      <img
                        src={pharmacy.photoUrl}
                        alt={pharmacy.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-5xl">
                        💊
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

                    <span className="absolute bottom-4 left-4 rounded-full border border-white/30 bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#245541] shadow-sm">
                      {t("pharmaciesPage.badge")}
                    </span>
                  </div>

                  <div className="p-5 sm:p-6">
                    <h3 className="text-xl font-semibold tracking-tight text-[#183d32] transition group-hover:text-[#38785b]">
                      {pharmacy.name}
                    </h3>

                    <p className="mt-2 text-sm font-medium text-[#54866b]">
                      {pharmacy.cityName || t("cityNotSpecified")}
                    </p>

                    <div className="mt-4 space-y-3">
                      <p className="text-sm leading-6 text-slate-600">
                        <span className="font-semibold text-slate-800">
                          {t("pharmaciesPage.address")}
                        </span>{" "}
                        {pharmacy.address || t("pharmaciesPage.notSpecified")}
                      </p>

                      <p className="text-sm text-slate-600">
                        <span className="font-semibold text-slate-800">
                          {t("pharmaciesPage.phone")}
                        </span>{" "}
                        {pharmacy.phone || t("pharmaciesPage.notSpecified")}
                      </p>
                    </div>

                    {pharmacy.description && (
                      <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">
                        {pharmacy.description}
                      </p>
                    )}

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-[#245541]">
                      {t("pharmaciesPage.detailsBtn")}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <p className="mt-10 text-center text-xs leading-5 text-slate-400">
          {t("pharmaciesPage.footerNote")}
        </p>
      </div>
    </main>
  );
}
