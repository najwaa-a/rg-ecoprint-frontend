import { useState } from "react";
import { generateProductDraft } from "../../api/ai"; // sesuaikan path jika beda

const blank = {
  name: "",
  category: "Fashion",
  price: "",
  stock: "",
  description: "",
};

export default function ProductForm({ onAdd }) {
  const [form, setForm] = useState(blank);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState("");

  // State khusus untuk asisten draf AI
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiSuccess, setAiSuccess] = useState(false);

  const update = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const handleGenerateDraft = async () => {
    const trimmed = aiPrompt.trim();
    if (trimmed.length < 10) {
      setAiError("Masukkan minimal 10 karakter agar AI bisa membuat draf.");
      return;
    }

    setIsGenerating(true);
    setAiError("");
    setAiSuccess(false);

    try {
      const draft = await generateProductDraft(trimmed);

      // Human-in-the-Loop: hanya mengisi form, belum simpan ke database
      setForm((prev) => ({
        ...prev,
        name: draft.name,
        category: draft.category,
        price: String(draft.price),
        stock: String(draft.stock),
        description: draft.description,
      }));

      setAiSuccess(true);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        "Gagal membuat draf dari AI. Silakan isi form secara manual.";
      setAiError(Array.isArray(message) ? message[0] : message);
    } finally {
      setIsGenerating(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    if (
      !form.name.trim() ||
      !form.price ||
      !form.stock ||
      Number(form.price) < 0 ||
      Number(form.stock) < 0
    ) {
      setError("Lengkapi nama, harga, dan stok dengan nilai yang valid.");
      return;
    }
    onAdd({ ...form, name: form.name.trim() });
    setForm(blank);
    setAiPrompt("");
    setAiSuccess(false);
    setAiError("");
    setError("");
    setExpanded(false);
  };

  return (
    <section className="form-panel">
      <button
        type="button"
        className="form-toggle"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span>
          <span className="plus-icon">{expanded ? "−" : "+"}</span> Tambahkan
          produk
        </span>
        <span className="toggle-hint">
          {expanded ? "TUTUP FORM" : "INPUT KOLEKSI BARU ↗"}
        </span>
      </button>

      {expanded && (
        <form onSubmit={submit} className="product-form">
          <div className="field-wide" style={{ paddingBottom: "12px", borderBottom: "1px solid #e5e7eb", marginBottom: "8px" }}>
            <label>
              Asisten Draf Produk (AI)
              <textarea
                rows="2"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Contoh: Dompet koin kulit motif daun jati, harga 120 ribu, stok 10"
                disabled={isGenerating}
              />
            </label>
            {aiError && <p className="form-error">{aiError}</p>}
            {aiSuccess && (
              <p style={{ fontSize: "0.85rem", color: "#2d6a4f", marginTop: "6px" }}>
                Draf berhasil dibuat. Silakan periksa kembali isian form sebelum menyimpan.
              </p>
            )}
            <button
              type="button"
              className="submit-button"
              onClick={handleGenerateDraft}
              disabled={isGenerating}
              style={{ marginTop: "8px" }}
            >
              {isGenerating ? "Menyusun draf..." : "Buat Draf dengan AI"}
            </button>
          </div>

          <label>
            Nama produk
            <input
              name="name"
              value={form.name}
              onChange={update}
              placeholder="Contoh: Syal Ecoprint Liora"
            />
          </label>
          <label>
            Kategori
            <select name="category" value={form.category} onChange={update}>
              <option>Fashion</option>
              <option>Kain</option>
              <option>Aksesori</option>
            </select>
          </label>
          <label>
            Harga (Rp)
            <input
              name="price"
              type="number"
              min="0"
              value={form.price}
              onChange={update}
              placeholder="150000"
            />
          </label>
          <label>
            Stok
            <input
              name="stock"
              type="number"
              min="0"
              value={form.stock}
              onChange={update}
              placeholder="10"
            />
          </label>
          <label className="field-wide">
            Deskripsi singkat
            <textarea
              name="description"
              value={form.description}
              onChange={update}
              placeholder="Ceritakan keunikan produk..."
              rows="2"
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="submit-button" type="submit">
            Simpan produk <span>↗</span>
          </button>
        </form>
      )}
    </section>
  );
}