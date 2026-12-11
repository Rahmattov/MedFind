
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100";

export default function Register() {
  const navigate = useNavigate();
  const { registerByEmail } = useAuth();

  const [role, setRole] = useState("patient");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setError("");
      setSubmitting(true);

      await registerByEmail({
        fullName,
        email,
        password,
        role,
      });

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  const accountTypes = [
    {
      value: "patient",
      title: "Patient",
      description: "Find healthcare",
      icon: "👤",
    },
    {
      value: "doctor",
      title: "Doctor",
      description: "Provide services",
      icon: "🩺",
    },
  ];

  const organizations = [
    {
      title: "Register a clinic",
      description: "Register your medical center and manage its services.",
      icon: "🏥",
      link: "/clinics/register",
    },
    {
      title: "Register a pharmacy",
      description: "Add your pharmacy to MedFind and reach more patients.",
      icon: "💊",
      link: "/pharmacies/register",
    },
  ];

  return (
    <section className="mx-auto max-w-lg px-4 py-12 sm:py-16">
      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-9">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-3xl">
            ✚
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Join MedFind
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <fieldset>
            <legend className={labelClass}>
              Choose your account type
            </legend>

            <div className="grid grid-cols-2 gap-3">
              {accountTypes.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  disabled={submitting}
                  onClick={() => setRole(item.value)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    role === item.value
                      ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-100"
                      : "border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  <span className="text-2xl">{item.icon}</span>
                  <span className="mt-3 block font-bold text-slate-900">
                    {item.title}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {item.description}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="fullName" className={labelClass}>
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="John Smith"
              autoComplete="name"
              required
              disabled={submitting}
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="example@gmail.com"
              autoComplete="email"
              required
              disabled={submitting}
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="new-password"
              required
              minLength={8}
              disabled={submitting}
              className={fieldClass}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-700 px-5 py-3.5 font-semibold text-white shadow-lg shadow-emerald-700/20 transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-emerald-700 hover:underline"
          >
            Sign in
          </Link>
        </p>

        <div className="my-8 flex items-center gap-4">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            For organizations
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <div className="space-y-3">
          {organizations.map((item) => (
            <Link
              key={item.link}
              to={item.link}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-emerald-400 hover:bg-emerald-50/50"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-2xl">
                {item.icon}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-slate-900 group-hover:text-emerald-800">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {item.description}
                </p>
              </div>

              <span className="text-lg text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-700">
                →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
