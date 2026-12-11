const specialtyTranslations = {
  ru: {
    Therapist: "Терапевт",
    Cardiologist: "Кардиолог",
    Dermatologist: "Дерматолог",
    Neurologist: "Невролог",
    Pediatrician: "Педиатр",
    Терапевт: "Терапевт",
    Кардиолог: "Кардиолог",
    Дерматолог: "Дерматолог",
    Невролог: "Невролог",
    Педиатр: "Педиатр",
  },
  en: {
    Therapist: "Therapist",
    Cardiologist: "Cardiologist",
    Dermatologist: "Dermatologist",
    Neurologist: "Neurologist",
    Pediatrician: "Pediatrician",
    Терапевт: "Therapist",
    Кардиолог: "Cardiologist",
    Дерматолог: "Dermatologist",
    Невролог: "Neurologist",
    Педиатр: "Pediatrician",
  },
  tj: {
    Therapist: "Терапевт",
    Cardiologist: "Кардиолог",
    Dermatologist: "Дерматолог",
    Neurologist: "Невролог",
    Pediatrician: "Педиатр",
    Терапевт: "Терапевт",
    Кардиолог: "Кардиолог",
    Дерматолог: "Дерматолог",
    Невролог: "Невролог",
    Педиатр: "Педиатр",
  },
};

export function formatSpecialtyName(value, fallback = "", lang = "ru") {
  if (!value || value === "Specialty not specified") return fallback;
  const normalizedLang = lang === "tg" ? "tj" : (lang?.split("-")[0] || "ru");
  const map = specialtyTranslations[normalizedLang] || specialtyTranslations.ru;

  return value
    .split(",")
    .map((part) => {
      const trimmed = part.trim();
      return map[trimmed] || trimmed;
    })
    .filter(Boolean)
    .join(", ");
}

export function getExperienceYearsLabel(years, lang = "ru") {
  const normalizedLang = lang === "tg" ? "tj" : (lang?.split("-")[0] || "ru");
  const num = Math.abs(Number(years) || 0);

  if (normalizedLang === "en") {
    return num === 1 ? "year" : "years";
  }
  if (normalizedLang === "tj") {
    return "сол";
  }

  const lastTwo = num % 100;
  const lastOne = num % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return "лет";
  if (lastOne === 1) return "год";
  if (lastOne >= 2 && lastOne <= 4) return "года";
  return "лет";
}

export function normalizeDoctor(doctor) {
  const specialty =
    doctor.specialties
      ?.map((item) => formatSpecialtyName(item.name))
      .filter(Boolean)
      .join(", ") || "Специальность не указана";

  return {
    id: doctor.id,
    name: doctor.fullName,
    rating: doctor.averageRating ?? 0,
    price: doctor.consultationPrice ?? 0,
    specialty,
    experience: doctor.experienceYears ?? 0,
    clinic: doctor.clinics?.[0]?.name || "Клиника не указана",
    searchTerms: [
      ...(doctor.specialties ?? []).map((item) => item.name),
      ...(doctor.clinics ?? []).map((item) => item.name),
    ],
    photoUrl: doctor.photoUrl || doctor.PhotoUrl,
  };
}

export function filterDoctors(doctors, search, specialty) {
  const query = search.trim().toLocaleLowerCase("ru");
  return doctors.filter((doctor) => {
    const matchesSearch = [doctor.name, doctor.specialty, doctor.clinic, ...doctor.searchTerms]
      .some((value) => value?.toLocaleLowerCase("ru").includes(query));
    const matchesSpecialty = specialty === "Все" ||
      doctor.specialty.split(",").some((item) => item.trim() === specialty);
    return matchesSearch && matchesSpecialty;
  });
}
