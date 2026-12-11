import { useId, useState } from "react";
import { apiRequest } from "../api/client";

export default function ProfilePhotoForm({
  endpoint,
  photoUrl,
  maxLength = 1000,
  onSaved,
}) {
  const inputId = useId();
  const [value, setValue] = useState(photoUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const result = await apiRequest(endpoint, {
        method: "PUT",
        body: JSON.stringify({ photoUrl: value.trim() }),
      });

      setValue(result.photoUrl ?? "");
      onSaved(result.photoUrl);
      setMessage(result.photoUrl ? "Фото сохранено." : "Фото удалено.");
    } catch (error) {
      setMessage(
        error.status === 403
          ? "У вас нет доступа к этому профилю."
          : error.message
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-5 rounded-xl border border-slate-200 bg-white p-4"
    >
      <label
        htmlFor={inputId}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        Ссылка на главное фото
      </label>

      <div className="flex flex-wrap gap-2">
        <input
          id={inputId}
          type="url"
          value={value}
          maxLength={maxLength}
          disabled={saving}
          placeholder="https://example.com/photo.jpg"
          onChange={(event) => {
            setValue(event.target.value);
            setMessage("");
          }}
          className="min-w-0 flex-auto rounded-lg border border-slate-300 px-3 py-2"
        />

        <button
          type="submit"
          disabled={saving || value.trim() === (photoUrl ?? "")}
          className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {saving ? "Сохраняем…" : "Сохранить"}
        </button>
      </div>

      {message && (
        <p role="status" className="mt-2 text-sm text-slate-700">
          {message}
        </p>
      )}
    </form>
  );
}