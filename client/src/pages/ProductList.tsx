import type { Product } from "../types/product";
import { getProductImage, getProductStock } from "../utils/product";

interface ProductListProps {
    products: Product[];
    cart: Record<number, number>;
    categoryNameById: Record<number, string>;
    onIncrease: (product: Product) => void;
    onDecrease: (productId: number) => void;
}

const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
});

export default function ProductList({
    products,
    cart,
    categoryNameById,
    onIncrease,
    onDecrease,
}: ProductListProps) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-sm">
            <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">Products</h2>
                    <p className="text-sm text-slate-500">Select quantity and add items to your order.</p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
                    Live inventory
                </span>
            </div>

            {products.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
                    No products found for this category.
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {products.map((product) => {
                        const stock = getProductStock(product);
                        const imageUrl = getProductImage(product);
                        const qtyInCart = cart[product.product_id] ?? 0;

                        return (
                            <article
                                key={product.product_id}
                                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div className="relative h-36 bg-slate-100">
                                    {imageUrl ? (
                                        <img src={imageUrl} alt={product.name} className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-sm text-slate-400">No image</div>
                                    )}
                                </div>

                                <div className="space-y-3 p-4">
                                    <div>
                                        <h3 className="text-base font-semibold text-slate-900">{product.name}</h3>
                                        <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">
                                            {product.category_name ??
                                                (product.category_id ? categoryNameById[product.category_id] : undefined) ??
                                                "Uncategorized"}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-semibold text-slate-900">{currency.format(product.price)}</span>
                                        <span className={stock < 10 ? "text-red-600" : "text-emerald-600"}>Stock: {stock}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <button
                                            type="button"
                                            onClick={() => onDecrease(product.product_id)}
                                            disabled={qtyInCart === 0}
                                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Remove
                                        </button>
                                        <span className="text-sm font-medium text-slate-700">{qtyInCart}</span>
                                        <button
                                            type="button"
                                            onClick={() => onIncrease(product)}
                                            disabled={qtyInCart >= stock}
                                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Add
                                        </button>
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