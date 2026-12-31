import { useEffect, useMemo, useState } from "react";
import type { LeadInput, Product } from "@svarni/shared";

const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

type CartLine = { productId: string; quantity: number };

export function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cart, setCart] = useState<CartLine[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("svarni-cart") ?? "[]") as CartLine[];
    } catch {
      return [];
    }
  });
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadStatus, setLeadStatus] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/catalog`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Catalogue could not be loaded");
        return response.json() as Promise<{ data: Product[] }>;
      })
      .then(({ data }) => setProducts(data))
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setError("We are unable to load the collection right now.");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    localStorage.setItem("svarni-cart", JSON.stringify(cart));
  }, [cart]);

  const categories = useMemo(
    () => ["all", ...new Set(products.map((product) => product.category))],
    [products],
  );
  const visibleProducts = category === "all"
    ? products
    : products.filter((product) => product.category === category);
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  const addToCart = (productId: string) => {
    setCart((current) => {
      const existing = current.find((line) => line.productId === productId);
      return existing
        ? current.map((line) => line.productId === productId
          ? { ...line, quantity: line.quantity + 1 }
          : line)
        : [...current, { productId, quantity: 1 }];
    });
  };

  const submitLead = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload: LeadInput = {
      customerName: String(form.get("customerName")),
      phone: String(form.get("phone")),
      email: String(form.get("email") ?? ""),
      message: String(form.get("message") ?? ""),
      productIds: cart.map((line) => line.productId),
    };
    setLeadStatus("Sending...");
    const response = await fetch(`${API_BASE}/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setLeadStatus("Please check your details and try again.");
      return;
    }
    setLeadStatus("Thank you. We will contact you shortly.");
    setCart([]);
  };

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Svarni home">
          <img src="/images/logo.png" alt="Svarni" />
          <span>SVARNI</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#collection">Collection</a>
          <a href="#story">Our Story</a>
          <a href="#contact">Contact</a>
        </nav>
        <button className="cart-button" onClick={() => setLeadOpen(true)}>
          Enquiry <span>{cartCount}</span>
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div>
            <p className="eyebrow">Maharashtrian Heritage</p>
            <h1>Culture Worn<br />With Pride.</h1>
            <p>Timeless jewellery inspired by tradition and crafted for today.</p>
            <a className="button" href="#collection">Explore Collection</a>
          </div>
        </section>

        <section className="story section" id="story">
          <p className="eyebrow">The Svarni Story</p>
          <h2>Heritage, made personal</h2>
          <p>
            Svarni celebrates Maharashtrian culture through thoughtful jewellery,
            blending traditional craft with modern grace.
          </p>
        </section>

        <section className="section collection" id="collection">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Curated for you</p>
              <h2>Our Collection</h2>
            </div>
            <div className="filters" aria-label="Product categories">
              {categories.map((item) => (
                <button
                  className={item === category ? "active" : ""}
                  key={item}
                  onClick={() => setCategory(item)}
                >
                  {item === "all" ? "All" : item}
                </button>
              ))}
            </div>
          </div>

          {loading && <p className="status">Loading the collection...</p>}
          {error && <p className="status error">{error}</p>}
          {!loading && !error && visibleProducts.length === 0 && (
            <p className="status">No pieces are available in this category yet.</p>
          )}
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <button className="product-image" onClick={() => setSelectedProduct(product)}>
                  <img src={product.imageUrl} alt={product.name} loading="lazy" />
                  {product.badge && <span>{product.badge}</span>}
                </button>
                <div className="product-copy">
                  <p className="category">{product.category}</p>
                  <h3>{product.name}</h3>
                  <p className="description">{product.description}</p>
                  <div className="product-action">
                    <strong>₹{(product.priceMinor / 100).toLocaleString("en-IN")}</strong>
                    <button disabled={!product.inStock} onClick={() => addToCart(product.id)}>
                      {product.inStock ? "Add to enquiry" : "Unavailable"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="contact section" id="contact">
          <p className="eyebrow">We would love to hear from you</p>
          <h2>Ask about a piece or place an enquiry</h2>
          <div className="contact-details">
            <a href="tel:+919821921453">+91 98219 21453</a>
            <a href="mailto:omsaraiya1@gmail.com">omsaraiya1@gmail.com</a>
          </div>
          <button className="button" onClick={() => setLeadOpen(true)}>Start an enquiry</button>
        </section>
      </main>

      {selectedProduct && (
        <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <section className="modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <button className="close" onClick={() => setSelectedProduct(null)} aria-label="Close">×</button>
            <img src={selectedProduct.imageUrl} alt={selectedProduct.name} />
            <div>
              <p className="category">{selectedProduct.category}</p>
              <h2>{selectedProduct.name}</h2>
              <p>{selectedProduct.description}</p>
              <strong>₹{(selectedProduct.priceMinor / 100).toLocaleString("en-IN")}</strong>
              <button className="button" disabled={!selectedProduct.inStock} onClick={() => addToCart(selectedProduct.id)}>
                Add to enquiry
              </button>
            </div>
          </section>
        </div>
      )}

      {leadOpen && (
        <div className="modal-backdrop" onClick={() => setLeadOpen(false)}>
          <section className="modal lead-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <button className="close" onClick={() => setLeadOpen(false)} aria-label="Close">×</button>
            <h2>Product enquiry</h2>
            <p>{cartCount} selected piece{cartCount === 1 ? "" : "s"}</p>
            <form onSubmit={submitLead}>
              <label>Name<input name="customerName" required minLength={2} maxLength={80} /></label>
              <label>Phone<input name="phone" required inputMode="tel" pattern="[6-9][0-9]{9}" /></label>
              <label>Email<input name="email" type="email" /></label>
              <label>Message<textarea name="message" maxLength={1000} /></label>
              <button className="button" type="submit">Send enquiry</button>
              {leadStatus && <p role="status">{leadStatus}</p>}
            </form>
          </section>
        </div>
      )}

      <footer>
        <p>© {new Date().getFullYear()} Svarni Jewellery</p>
        <p>Culture Worn With Pride.</p>
      </footer>
    </>
  );
}
