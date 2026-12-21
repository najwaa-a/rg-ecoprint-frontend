export default function ProductCard({ product, onDelete, index }) {
  const rupiah = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(product.price);
  return (
    <article className="product-card">
      <div className="product-image">
        <img
          src={product.image || "/assets/kain-ecoprint.png"} // ganti ke gambar default netral kamu
          alt={product.name}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = "/assets/syal-rg.jpg"; // atau gambar placeholder lain
          }}
        />
        <span className="product-number">0{index + 1}</span>
        <button
          className="delete-product"
          type="button"
          onClick={() => onDelete(product.id)}
          aria-label={`Hapus ${product.name}`}
          title="Hapus produk"
        >
          ×
        </button>
      </div>
      <div className="product-details">
        <div className="product-meta">
          <span>{product.category}</span>
          <span className={product.stock <= 5 ? "stock-low" : ""}>
            {product.stock} stok
          </span>
        </div>
        <h3>{product.name}</h3>
        <p>
          {product.description ||
            "Karya ecoprint dengan motif alami yang unik."}
        </p>
        <div className="product-price-row">
          <strong>{rupiah}</strong>
          <span>↗</span>
        </div>
      </div>
    </article>
  );
}
