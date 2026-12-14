import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/layouts/Navbar";
import Footer from "@/components/layouts/Footer";
import ProductIntro from "@/components/products/ProductIntro";
import ProductStats from "@/components/products/ProductStats";
import ProductForm from "@/components/products/ProductForm";
import ProductList from "@/components/products/ProductList";
import AuthModal from "@/components/auth/AuthModal";

export default function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("accessToken") || "",
  );
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua");
  const [notice, setNotice] = useState("");

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setShowAdminLogin(false);
    showNotice("Keluar dari mode admin.");
  };

  useEffect(() => {
    fetch("http://127.0.0.1:3000/products")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const productsWithImages = data.map((item, index) => {
            let defaultImg = "/assets/sepatu-hero.png";

            if (item.name.toLowerCase().includes("kipas")) {
              defaultImg = "/assets/kipas-rg.jpg";
            } else if (item.name.toLowerCase().includes("tas")) {
              defaultImg = "/assets/tas-rg.jpg";
            } else if (
              item.name.toLowerCase().includes("kain") ||
              item.category === "Kain"
            ) {
              defaultImg = "/assets/kain-rg.jpg";
            } else if (index === 2) {
              defaultImg = "/assets/tas-rg.jpg";
            } else if (index === 3) {
              defaultImg = "/assets/kipas-rg.jpg";
            }

            return {
              ...item,
              image: item.image || defaultImg,
            };
          });
          setProducts(productsWithImages);
        }
      })
      .catch((err) => console.error("Gagal memuat data:", err));
  }, []);

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product.name.toLowerCase().includes(search.toLowerCase()) &&
          (category === "Semua" || product.category === category),
      ),
    [products, search, category],
  );

  const addProduct = async (form) => {
    try {
      const response = await fetch("http://127.0.0.1:3000/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          price: Number(form.price),
          category: form.category,
          stock: Number(form.stock),
        }),
      });

      if (response.status === 401) {
        handleLogout();
        showNotice("Sesi berakhir, silakan masuk kembali.");
        return;
      }

      if (!response.ok) {
        throw new Error("Gagal menambahkan produk");
      }

      const newProduct = await response.json();
      setProducts((current) => [newProduct, ...current]);
      showNotice(`${form.name} berhasil ditambahkan.`);
    } catch (error) {
      console.error(error);
      showNotice("Gagal menambahkan produk.");
    }
  };

  const deleteProduct = async (id) => {
    if (!token) {
      setShowAdminLogin(true);
      showNotice("Masuk sebagai admin untuk menghapus produk.");
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:3000/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleLogout();
        showNotice("Sesi berakhir, silakan masuk kembali.");
        return;
      }

      if (!response.ok) {
        throw new Error("Gagal menghapus produk");
      }

      setProducts((current) => current.filter((product) => product.id !== id));
      showNotice("Produk dihapus.");
    } catch (error) {
      console.error("Gagal menghapus produk:", error);
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main>
        <ProductIntro />
        <section className="catalog-section" id="produk">
          <div className="section-heading">
            <div>
              <p className="eyebrow">KATALOG PRODUK</p>
              <h2>
                Produk dengan cerita <em>alami.</em>
              </h2>
              <p className="section-copy">
                Jelajahi koleksi pilihan RG Ecoprint.
              </p>
            </div>

            <div className="admin-controls">
              {!token ? (
                <button
                  type="button"
                  className="admin-toggle-btn"
                  onClick={() => setShowAdminLogin(!showAdminLogin)}
                >
                  {showAdminLogin ? "Tutup" : "Login Admin"}
                </button>
              ) : (
                <>
                  <span className="admin-badge">
                    {user?.name || "Admin"}
                  </span>
                  <button
                    type="button"
                    className="admin-logout-btn"
                    onClick={handleLogout}
                  >
                    Keluar
                  </button>
                </>
              )}
            </div>
          </div>

          {!token && showAdminLogin && (
            <AuthModal
              onLoginSuccess={(newToken, loggedInUser) => {
                setToken(newToken);
                setUser(loggedInUser);
                setShowAdminLogin(false);
                showNotice(`Masuk sebagai ${loggedInUser?.name || "Admin"}.`);
              }}
            />
          )}

          <ProductStats products={products} />

          {token && <ProductForm onAdd={addProduct} />}

          {notice && (
            <p className="notice" role="status">
              {notice}
            </p>
          )}

          <div className="filter-row">
            <label className="search-box">
              <span>⌕</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama produk..."
                aria-label="Cari nama produk"
              />
            </label>
            <label className="category-filter">
              <span>Kategori</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option>Semua</option>
                <option>Fashion</option>
                <option>Kain</option>
                <option>Aksesori</option>
              </select>
            </label>
          </div>

          <ProductList products={filteredProducts} onDelete={deleteProduct} />
        </section>

        <section className="story-section" id="tentang">
          <div className="story-image">
            <img
              src="/assets/liora-motif.png"
              alt="Detail motif daun alami pada kain ecoprint"
            />
          </div>
          <div className="story-copy">
            <p className="eyebrow">DARI ALAM, UNTUK KESEHARIAN</p>
            <h2>
              Setiap helai daun punya <em>kisahnya.</em>
            </h2>
            <p>
              RG Ecoprint mengolah keindahan bentuk dan warna alami tumbuhan
              menjadi motif yang khas. Setiap karya memiliki karakter
              tersendiri, sekaligus mengajak kita lebih dekat dengan alam.
            </p>
            <a className="text-link" href="#produk">
              Jelajahi katalog <span>↗</span>
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}