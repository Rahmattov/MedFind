import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatSpecialtyName, getExperienceYearsLabel } from "../pages/doctorSearchUtils";

export default function DoctorPreview({ doctor }) {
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
          {formatSpecialtyName(doctor.specialty, t("doctorCard.specialtyNotSpecified"), i18n.language)}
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

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}
