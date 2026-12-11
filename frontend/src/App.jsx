
import { Routes, Route, Navigate, useLocation, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Pharmacies from "./pages/pharmacies/Pharmacies";
import Header from "./components/Header";
import PharmacyRegister from "./pages/pharmacies/PharmacyRegister";
import PharmacyRequests from "./pages/admin/PharmacyRequests";
import PharmacyDetails from "./pages/pharmacies/PharmacyDetails";

import Home from "./pages/Home";
import DoctorSearch from "./pages/DoctorSearch";
import DoctorProfile from "./pages/DoctorProfile";
import ClinicDashboard from "./pages/clinics/ClinicDashboard";

import PatientLogin from "./pages/PatientLogin";
import Register from "./pages/Register";
import PatientProfile from "./pages/PatientProfile";

import RequireAuth from "./components/RequireAuth";

import Clinics from "./pages/clinics/clinics";
import ClinicRegister from "./pages/clinics/ClinicRegister";
import ClinicDetails from "./pages/clinics/ClinicDetails";

import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Patients from "./pages/admin/Patients";
import Doctors from "./pages/admin/Doctors";
import AdminClinics from "./pages/admin/Clinics";
import ClinicRequests from "./pages/admin/ClinicRequests";
import DoctorAssignments from "./pages/admin/DoctorAssignments";

export default function App() {
  const { t } = useTranslation();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <div className="flex min-h-screen flex-col bg-sand text-slate-800">
      {!isAdminRoute && <Header />}

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="patients" element={<Patients />} />
            <Route path="doctors" element={<Doctors />} />
            <Route path="clinics" element={<AdminClinics />} />
            <Route path="clinic-requests" element={<ClinicRequests />} />
            <Route path="pharmacy-requests" element={<PharmacyRequests />} />
            <Route path="doctor-assignments" element={<DoctorAssignments />} />
          </Route>

          <Route path="/search" element={<DoctorSearch />} />
          <Route path="/doctor/:id" element={<DoctorProfile />} />

          <Route path="/clinics" element={<Clinics />} />
          <Route path="/pharmacies" element={<Pharmacies />} />
          <Route path="/pharmacies/:id" element={<PharmacyDetails />} />
          <Route path="/clinics/register" element={<ClinicRegister />} />
          <Route path="/clinics/:id" element={<ClinicDetails />} />

          <Route path="/login" element={<PatientLogin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/pharmacies/register" element={<PharmacyRegister />} />

          <Route
            path="/profile"
            element={
              <RequireAuth>
                <PatientProfile />
              </RequireAuth>
            }
          />

          <Route path="/dashboard" element={<ClinicDashboard />} />

          <Route
            path="/profile-demo"
            element={<Navigate to="/doctor/1" replace />}
          />

          <Route
            path="/clinic-dashboard"
            element={
              <RequireAuth>
                <ClinicDashboard />
              </RequireAuth>
            }
          />

          <Route
            path="*"
            element={
              <div className="mx-auto max-w-6xl px-6 py-20 text-center">
                <h1 className="text-5xl font-bold text-brand-900">404</h1>
                <p className="mt-3 text-slate-500">{t("notFoundTitle")}</p>
              </div>
            }
          />
        </Routes>
      </main>

      {!isAdminRoute && (
        <footer className="mt-12 border-t border-white/10 bg-[#122d43] text-slate-200">         
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid grid-cols-2 gap-x-5 gap-y-8 py-10 sm:grid-cols-[2fr_1fr_1fr] sm:gap-10 sm:py-12">
              <div className="col-span-2 sm:col-span-1">
                <Link
                  to="/"
                  className="inline-block text-2xl font-extrabold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
                >
                  Med<span className="text-teal-300">Find</span>
                </Link>

                <p className="mt-3 max-w-xs text-sm leading-6 text-slate-300">
                  {t("footer.description")}
                </p>
              </div>

              {[
                {
                  title: t("footer.catalogTitle"),
                  links: [
                    ["/search", t("doctors")],
                    ["/clinics", t("clinics")],
                    ["/pharmacies", t("pharmacies")],
                  ],
                },
                {
                  title: t("footer.orgsTitle"),
                  links: [
                    ["/clinics/register", t("footer.registerClinic")],
                    ["/pharmacies/register", t("footer.registerPharmacy")],
                  ],
                },
              ].map(({ title, links }) => (
                <nav key={title} aria-label={title}>
                  <h2 className="text-sm font-semibold text-white">{title}</h2>

                  <ul className="mt-2">
                    {links.map(([to, label]) => (
                      <li key={to}>
                        <Link
                          to={to}
                          className="inline-block py-2 text-sm text-slate-300 underline-offset-4 transition hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
                        >
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>

            <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-white/15 py-5 text-sm text-slate-300">
              <span>© {new Date().getFullYear()} MedFind</span>
              <span>{t("footer.location")}</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
