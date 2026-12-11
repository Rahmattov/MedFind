
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../auth/AuthContext";

export default function PatientLogin() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const successMessage = location.state?.message;

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(form);
      navigate(location.state?.from || "/profile", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-[82vh] items-center justify-center bg-[#f6f8f5] px-5 py-14 sm:py-20">
      <div className="w-full max-w-md">
        <form
          onSubmit={handleSubmit}
          className="relative overflow-hidden rounded-3xl border border-[#e5eae3] bg-white p-7 shadow-xl shadow-slate-900/[0.05] sm:p-9"
        >
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#173f35] via-[#245747] to-teal-500" />

          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#eaf2eb] px-3.5 py-1.5 text-xs font-semibold text-[#173f35]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              {t("loginPage.badge")}
            </span>

            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#173f35] sm:text-3xl">
              {t("loginPage.title")}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {t("loginPage.subtitle")}
            </p>
          </div>

          {successMessage && (
            <p
              role="status"
              className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              {successMessage}
            </p>
          )}

          <div className="mt-7">
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              {t("loginPage.emailLabel")}
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="example@email.com"
              required
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-[#fafbf9] px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#245747] focus:bg-white focus:ring-4 focus:ring-emerald-900/10"
            />
          </div>

          <div className="mt-5">
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              {t("loginPage.passwordLabel")}
            </label>

            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder={t("loginPage.passwordPlaceholder")}
              required
              value={form.password}
              onChange={(event) =>
                setForm({ ...form, password: event.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-[#fafbf9] px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#245747] focus:bg-white focus:ring-4 focus:ring-emerald-900/10"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-7 w-full rounded-xl bg-[#173f35] px-4 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#245747] hover:shadow-lg disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? t("loginPage.submitting") : t("loginPage.submit")}
          </button>

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-400">{t("loginPage.or")}</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <p className="text-center text-sm text-slate-600">
            {t("loginPage.noAccount")}{" "}
            <Link
              to="/register"
              className="font-semibold text-[#173f35] underline-offset-4 transition hover:text-[#245747] hover:underline"
            >
              {t("loginPage.registerLink")}
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
