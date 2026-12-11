
import { useTranslation } from "react-i18next";

const languages = [
  { code: "ru", label: "RU", title: "Русский" },
  { code: "en", label: "EN", title: "English" },
  { code: "tj", label: "TJ", title: "Тоҷикӣ" },
];

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const rawLang = i18n.resolvedLanguage?.split("-")[0] || i18n.language || "ru";
  const currentLang = rawLang === "tg" ? "tj" : rawLang;

  function changeLanguage(code) {
    i18n.changeLanguage(code);
    localStorage.setItem("medfind-language", code);
  }

  return (
    <div
      role="group"
      aria-label="Выбор языка / Choose language"
      className="inline-flex items-center rounded-2xl border border-slate-200/80 bg-slate-50/90 p-1"
    >
      {languages.map((language) => {
        const active = currentLang === language.code;
        return (
          <button
            key={language.code}
            type="button"
            title={language.title}
            aria-pressed={active}
            onClick={() => changeLanguage(language.code)}
            className={`inline-flex w-9 items-center justify-center rounded-xl py-1.5 text-center text-xs font-bold tracking-wide transition ${
              active
                ? "bg-[#173f35] text-white shadow-sm"
                : "text-slate-600 hover:bg-white hover:text-slate-900"
            }`}
          >
            {language.label}
          </button>
        );
      })}
    </div>
  );
}
