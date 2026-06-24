import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShoppingBag, Plus, Star, Send } from "lucide-react";

import PageShell from "../components/layout/PageShell";
import LuxuryButton from "../components/ui/LuxuryButton";

import {
  getListings,
  createListing,
} from "../services/listingService";

function MarketplacePage() {
  const [listings, setListings] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Beat Pack",
    price: "",
    coverImage: "",
    assetUrl: "",
  });

  const loadListings = async () => {
    try {
      const data = await getListings();
      setListings(data);
    } catch {
      alert("Failed to load marketplace");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, []);

  const handleCreateListing = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.price) {
      alert("Title and price are required");
      return;
    }

    try {
      const newListing = await createListing({
        ...form,
        price: Number(form.price),
      });

      setListings((prev) => [newListing, ...prev]);

      setForm({
        title: "",
        description: "",
        category: "Beat Pack",
        price: "",
        coverImage: "",
        assetUrl: "",
      });
    } catch {
      alert("Failed to create listing");
    }
  };

  const total = cart.reduce((sum, item) => sum + Number(item.price || 0), 0);

  return (
    <PageShell>
      <div className="mx-auto max-w-[1500px] pb-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
          <p className="mb-4 text-xs uppercase tracking-[0.7em] text-[#a8171f]">
            Digital Marketplace
          </p>

          <h1 className="anthem-title text-[16vw] leading-[0.78] tracking-[-0.08em] sm:text-[11vw] lg:text-[7.5vw]">
            BUY THE
            <span className="block text-[#8f171b]">UNDERGROUND</span>
          </h1>

          <p className="mt-7 max-w-3xl text-lg leading-relaxed text-white/55">
            Real creator listings from Anthem artists. Sell beats, presets,
            visuals, services, packs, and digital assets.
          </p>
        </motion.div>

        <section className="mt-12 grid gap-5 lg:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            <form
              onSubmit={handleCreateListing}
              className="luxury-panel rounded-[2rem] p-6"
            >
              <p className="text-xs uppercase tracking-[0.5em] text-[#a8171f]">
                Sell Asset
              </p>

              <h2 className="anthem-title mt-3 text-5xl">CREATE LISTING</h2>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Listing title"
                  className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none placeholder:text-white/25 focus:border-[#8f171b]"
                />

                <input
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: e.target.value })
                  }
                  type="number"
                  placeholder="Price in ₹"
                  className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none placeholder:text-white/25 focus:border-[#8f171b]"
                />

                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="rounded-2xl border border-white/10 bg-black px-5 py-4 text-white outline-none focus:border-[#8f171b]"
                >
                  <option>Beat Pack</option>
                  <option>Preset Pack</option>
                  <option>Artwork Pack</option>
                  <option>Sample Pack</option>
                  <option>Video Asset</option>
                  <option>Service</option>
                  <option>Other</option>
                </select>

                <input
                  value={form.coverImage}
                  onChange={(e) =>
                    setForm({ ...form, coverImage: e.target.value })
                  }
                  placeholder="Cover image URL optional"
                  className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none placeholder:text-white/25 focus:border-[#8f171b]"
                />

                <input
                  value={form.assetUrl}
                  onChange={(e) =>
                    setForm({ ...form, assetUrl: e.target.value })
                  }
                  placeholder="Asset/demo URL optional"
                  className="md:col-span-2 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none placeholder:text-white/25 focus:border-[#8f171b]"
                />

                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe what the buyer gets..."
                  className="md:col-span-2 min-h-28 resize-none rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none placeholder:text-white/25 focus:border-[#8f171b]"
                />
              </div>

              <button
                type="submit"
                className="mt-5 inline-flex items-center gap-3 rounded-full border border-[#8f171b]/40 bg-[#8f171b]/15 px-6 py-4 text-sm uppercase tracking-[0.3em] text-white transition hover:bg-[#8f171b]/25"
              >
                <Send size={16} />
                Publish
              </button>
            </form>

            {loading ? (
              <div className="luxury-panel rounded-[2rem] p-8">
                <h2 className="anthem-title text-5xl text-[#8f171b]">
                  LOADING MARKET
                </h2>
              </div>
            ) : listings.length === 0 ? (
              <div className="luxury-panel rounded-[2rem] p-8">
                <h2 className="anthem-title text-5xl">NO LISTINGS YET</h2>
                <p className="mt-3 text-white/40">
                  Create the first real marketplace listing above.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-3">
                {listings.map((product, index) => (
                  <motion.article
                    key={product._id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="luxury-panel overflow-hidden rounded-[2rem]"
                  >
                    <div className="grid h-72 place-items-center bg-[radial-gradient(circle_at_center,rgba(151,27,32,.48),rgba(0,0,0,.88)_70%)]">
                      {product.coverImage ? (
                        <img
                          src={product.coverImage}
                          alt={product.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ShoppingBag size={44} className="text-white/80" />
                      )}
                    </div>

                    <div className="p-6">
                      <p className="text-xs uppercase tracking-[0.35em] text-[#a8171f]">
                        {product.category}
                      </p>

                      <h2 className="anthem-title mt-3 text-4xl tracking-[-0.06em]">
                        {product.title}
                      </h2>

                      <p className="mt-2 text-sm text-white/40">
                        by {product.seller?.artistName}
                      </p>

                      {product.description && (
                        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-white/40">
                          {product.description}
                        </p>
                      )}

                      <div className="mt-6 flex items-center justify-between">
                        <span className="anthem-title text-3xl">
                          ₹{product.price}
                        </span>

                        <button
                          onClick={() => setCart((prev) => [...prev, product])}
                          className="grid h-12 w-12 place-items-center rounded-full bg-[#971b20] transition hover:bg-[#b6252b]"
                        >
                          <Plus size={20} />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>

          <aside className="luxury-panel blood-glow h-fit rounded-[2rem] p-6">
            <div className="mb-5 flex items-center gap-3">
              <Star className="text-[#a8171f]" />
              <h2 className="anthem-title text-4xl">CART</h2>
            </div>

            <div className="space-y-4">
              {cart.length === 0 ? (
                <p className="rounded-2xl border border-white/10 bg-black/35 p-4 text-sm text-white/35">
                  No items added yet.
                </p>
              ) : (
                cart.map((item, index) => (
                  <div
                    key={`${item._id}-${index}`}
                    className="rounded-2xl border border-white/10 bg-black/35 p-4"
                  >
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm text-white/40">₹{item.price}</p>
                  </div>
                ))
              )}
            </div>

            <div className="my-6 h-px bg-white/10" />

            <div className="mb-6 flex items-center justify-between">
              <span className="text-white/45">Total</span>
              <span className="anthem-title text-4xl">₹{total}</span>
            </div>

            <LuxuryButton className="w-full">Mock Checkout</LuxuryButton>

            <p className="mt-4 text-xs leading-relaxed text-white/30">
              Real listings now come from MongoDB. Checkout can later connect to
              Razorpay or Stripe.
            </p>
          </aside>
        </section>
      </div>
    </PageShell>
  );
}

export default MarketplacePage;