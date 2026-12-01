"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./cart-context";
import {
  getProductVariants,
  getProductVariantSlug,
  getProductVariantLabel,
  getVariantImages,
  type Product,
} from "../lib/products";
import { formatPrice } from "../lib/currency";
import { useCatalog } from "./catalog-context";

/*
  Palette under test
  primary #6D28D9, dark #4C1D95, light #F3E8FF, green #20A800, background #FAFAFA
  green buttons use dark text #0B1F05 (white on this green is too low contrast)
  neutrals: text #1F1B2E, muted #6B6680
*/

const addButtonBase =
  "absolute bottom-3 right-3 z-10 flex h-10 w-10 items-center justify-center gap-2 rounded-full text-xs font-semibold shadow-[0_2px_8px_rgba(76,29,149,0.28)] transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:inset-x-4 md:bottom-4 md:h-11 md:w-auto";

// Round icon on phones; full-width pill that appears on hover for larger screens
const addButtonIdle =
  "bg-[#20A800] text-white hover:bg-[#2FC106] md:translate-y-2 md:bg-[#20A800] md:text-white md:opacity-0 md:shadow-sm md:hover:bg-[#2FC106] md:hover:text-white md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100 [@media(hover:none)]:md:translate-y-0 [@media(hover:none)]:md:bg-[#20A800] [@media(hover:none)]:md:text-[#0B1F05] [@media(hover:none)]:md:opacity-100";

// Stays visible briefly after an item is added
const addButtonAdded =
  "bg-[#4C1D95] text-white md:translate-y-0 md:opacity-100";

export function ProductGrid({ products }: { products: Product[] }) {
  const { addToCart } = useCart();
  const {
    products: catalogProducts,
    ready: catalogReady,
    loadError,
  } = useCatalog();
  const [addedId, setAddedId] = useState<string | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const currentProducts =
    catalogReady && !loadError
      ? products.flatMap((product) => {
          const currentProduct = catalogProducts.find(
            ({ id }) => id === product.id,
          );
          if (!currentProduct) return [];
          const visibleVariantIds = new Set(
            getProductVariants(product).map(({ id }) => id),
          );
          return [
            {
              ...currentProduct,
              variants: getProductVariants(currentProduct).filter(({ id }) =>
                visibleVariantIds.has(id),
              ),
            },
          ];
        })
      : products;
  const productOptions = currentProducts.flatMap((product) =>
    getProductVariants(product).map((variant) => ({ product, variant })),
  );

  if (productOptions.length === 0) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl bg-[#F3E8FF] px-6 py-12 text-center">
        <span
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-[#8B5CF6]"
          aria-hidden="true"
        >
          ✳
        </span>
        <h3 className="mb-2 text-lg font-medium text-[#4C1D95]">
          No supplements found
        </h3>
        <p className="mb-0 max-w-xs text-sm leading-6 text-[#6B6680]">
          Try a different search or remove a filter to see more.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 xl:grid-cols-4">
      {productOptions.map(({ product, variant }) => {
        const optionKey = `${product.id}:${variant.id}`;
        const added = addedId === optionKey;
        const rating = variant.rating;
        const detailHref = `/products/${product.id}?variant=${encodeURIComponent(getProductVariantSlug(variant, getProductVariants(product)))}`;
        const image = getVariantImages(product, variant)[0]?.url ?? "";

        return (
          <article className="group min-w-0" key={optionKey}>
            {/* Product image */}
            <div
              className={`relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#F3E8FF] ${variant.tone ?? ""}`}
            >
              <Link
                href={detailHref}
                aria-label={`View ${product.name}, ${getProductVariantLabel(variant)}`}
                className="absolute inset-0 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#6D28D9]"
              >
                <Image
                  src={image}
                  alt={variant.alt ?? ""}
                  width={500}
                  height={500}
                  priority={productOptions.length <= 4}
                  quality={90}
                  sizes="(max-width: 600px) 50vw, (max-width: 1200px) 33vw, 25vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.53] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  unoptimized
                />
              </Link>

              {/* Product label */}
              {/* {variant.tag && (
                <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-white/95 px-3 py-1 text-[11px] font-medium text-[#6D28D9] shadow-[0_1px_2px_rgba(76,29,149,0.1)] sm:left-4 sm:top-4 sm:text-xs">
                  {variant.tag}
                </span>
              )} */}

              {/* Add to bag */}
              <button
                type="button"
                className={`${addButtonBase} ${added ? addButtonAdded : addButtonIdle}`}
                onClick={() => {
                  addToCart(product, 1, variant.id);
                  setAddedId(optionKey);
                  clearTimeout(resetTimer.current);
                  resetTimer.current = setTimeout(() => setAddedId(null), 1600);
                }}
                aria-label={`Add ${product.name}, ${getProductVariantLabel(variant)} to bag`}
              >
                <span className="max-md:hidden">
                  {added ? "Added" : "Add to bag"}
                </span>
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={added ? 2.2 : 1.7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={added ? "text-white" : undefined}
                  aria-hidden="true"
                >
                  {added ? (
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  ) : (
                    <>
                      <path d="M5 8h14l1 12H4L5 8Z" />
                      <path d="M9 8a3 3 0 0 1 6 0" />
                    </>
                  )}
                </svg>
              </button>

              <span className="sr-only" role="status">
                {added
                  ? `${product.name}, ${getProductVariantLabel(variant)} added to bag`
                  : ""}
              </span>
            </div>

            {/* Product information */}
            <div className="pt-4">
              <Link
                href={detailHref}
                className="group/name block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D28D9]"
              >
                <h3 className="mb-1 truncate text-[16px] font-medium leading-snug text-[#333333] transition-colors group-hover/name:text-[#6D28D9] sm:text-[16px]">
                  {product.name}
                </h3>

                {typeof rating === "number" && rating > 0 && (
                  <span
                    className="mb-1.5 flex items-center gap-1.5 text-xs text-[#8a6a14]"
                    role="img"
                    aria-label={`Rated ${rating.toFixed(1)} out of 5`}
                  >
                    <span
                      aria-hidden="true"
                      className="text-[#20A800] text-[20px]"
                    >
                      {Array.from({ length: 5 }, (_, index) =>
                        index < Math.round(rating) ? "★" : "☆",
                      ).join("")}
                    </span>
                    <span
                      className="text-[#6B6680] text-[12px]"
                      aria-hidden="true"
                    >
                      {rating.toFixed(1)}
                    </span>
                  </span>
                )}

                <p className="mb-0 line-clamp-2 text-[12px] leading-5 text-[#6B6680] sm:text-[13px]">
                  {getProductVariantLabel(variant)}
                </p>
              </Link>

              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="mb-0 text-[17px] text-[#0B1F05] font-semibold tracking-tight sm:text-[17px]">
                  {formatPrice(variant.price)}
                </p>
                {/* <span className="rounded-full bg-[#F3E8FF] px-2.5 py-1 text-[11px] text-[#4C1D95]">
                  {variant.form}
                </span> */}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
