import type { Product } from "../types/product";
import { getProductImage, getProductStock } from "../utils/product";

interface ProductListProps {
  products: Product[];
  cart: Record<number, number>;
  categoryNameById: Record<number, string>;
  onIncrease: (product: Product) => void;
  onDecrease: (productId: number) => void;
}

export default function ProductList({
  products,
  cart,
  categoryNameById,
  onIncrease,
  onDecrease,
}: ProductListProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 font-heading">Our Menu Products</h2>
          <p className="text-xs text-slate-500">
            {products.length} {products.length === 1 ? "item" : "items"} available in this category
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
            <span className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
            Live Inventory Sync
          </span>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white/60 p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-2xl text-slate-400 mb-3">
            🔍
          </div>
          <h3 className="text-base font-bold text-slate-800">No products found</h3>
          <p className="text-xs text-slate-500 mt-1">Try selecting another category or clear your search filter.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const stock = getProductStock(product);
            const imageUrl = getProductImage(product);
            const qtyInCart = cart[product.product_id] ?? 0;
            const isOutOfStock = stock <= 0;
            const isAtMaxCart = qtyInCart >= stock;

            const categoryName =
              product.category_name ??
              (product.category_id ? categoryNameById[product.category_id] : undefined) ??
              "General";

            return (
              <article
                key={product.product_id}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-slate-300"
              >
                {/* Image Container */}
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-slate-100 text-sm font-semibold text-slate-400">
                      📦 No image preview
                    </div>
                  )}

                  {/* Badges Overlay */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                    <span className="rounded-full bg-slate-900/80 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-white shadow-xs">
                      {categoryName}
                    </span>

                    {isOutOfStock ? (
                      <span className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-extrabold text-white shadow-md">
                        Out of Stock
                      </span>
                    ) : stock <= 5 ? (
                      <span className="rounded-full bg-amber-500 px-3 py-1 text-[11px] font-extrabold text-white shadow-md">
                        Low Stock: {stock} left
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-600/90 backdrop-blur-xs px-3 py-1 text-[11px] font-bold text-white shadow-xs">
                        {stock} in stock
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-slate-900 leading-snug group-hover:text-teal-700 transition">
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Price</span>
                      <span className="text-lg font-extrabold text-slate-900">
                        Rs. {Number(product.price).toFixed(2)}
                      </span>
                    </div>

                    {/* Cart Controls */}
                    {qtyInCart === 0 ? (
                      <button
                        type="button"
                        onClick={() => onIncrease(product)}
                        disabled={isOutOfStock}
                        className="rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-teal-600 hover:shadow-teal-500/20 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
                      >
                        {isOutOfStock ? "Out of Stock" : "+ Add to Cart"}
                      </button>
                    ) : (
                      <div className="flex items-center rounded-2xl border border-slate-200 bg-slate-50 p-1 shadow-xs">
                        <button
                          type="button"
                          onClick={() => onDecrease(product.product_id)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-slate-700 font-bold shadow-xs hover:bg-slate-200 transition"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-extrabold text-slate-900">
                          {qtyInCart}
                        </span>
                        <button
                          type="button"
                          onClick={() => onIncrease(product)}
                          disabled={isAtMaxCart}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white font-bold shadow-xs hover:bg-teal-600 transition disabled:opacity-30 disabled:cursor-not-allowed"
                          title={isAtMaxCart ? `Max stock limit (${stock}) reached` : "Add another"}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}