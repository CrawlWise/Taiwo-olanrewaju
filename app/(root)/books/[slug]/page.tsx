import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

import { sanityFetch } from "@/sanity/live";
import { client } from "@/sanity/client";
import {
  BOOK_BY_SLUG_QUERY,
  ALL_BOOK_SLUGS_QUERY,
  AMAZON_BOOK_BY_SLUG_QUERY,
  ALL_AMAZON_BOOK_SLUGS_QUERY,
} from "@/sanity/queries";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Star } from "lucide-react";
import BookSlugActionClient from "./BookSlugActionClient";
import { AmazonPurchaseDropdown } from "@/components/books/AmazonPurchaseDropdown";
import type { AmazonBook } from "@/types/book";

interface BookPageProps {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ type?: string }>;
}

export async function generateStaticParams() {
  const [stores, amazonBooks] = await Promise.all([
    client.fetch<Array<{ slugs: string[] }>>(ALL_BOOK_SLUGS_QUERY),
    client.fetch<Array<{ slug: string }>>(ALL_AMAZON_BOOK_SLUGS_QUERY),
  ]);

  const storeSlugs =
    stores?.flatMap((store) =>
      (store.slugs ?? []).map((slug) => ({
        slug,
      }))
    ) ?? [];

  const amazonSlugs =
    amazonBooks?.map((book) => ({
      slug: book.slug,
    })) ?? [];

  return [...storeSlugs, ...amazonSlugs];
}

export async function generateMetadata({
  params,
  searchParams,
}: BookPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { type } = (await searchParams) ?? {};
  const isHardCopy = type === "hardcopy";

  const [{ data: storeData }, { data: amazonData }] = await Promise.all([
    sanityFetch({
      query: BOOK_BY_SLUG_QUERY,
      params: { slug },
    }) as Promise<{ data: { tier?: string; book?: any } | null }>,
    sanityFetch({
      query: AMAZON_BOOK_BY_SLUG_QUERY,
      params: { slug },
    }) as Promise<{ data: AmazonBook | null }>,
  ]);

  if (isHardCopy && amazonData) {
    return {
      title: `${amazonData.name} | Taiwo Olanrewaju`,
      description:
        amazonData.description ?? "A hard-copy book by Taiwo Olanrewaju.",
    };
  }

  if (storeData?.book) {
    return {
      title: `${storeData.book.title} | Taiwo Olanrewaju`,
      description:
        storeData.book.summary ?? "A financial guide by Taiwo Olanrewaju.",
    };
  }

  if (amazonData) {
    return {
      title: `${amazonData.name} | Taiwo Olanrewaju`,
      description:
        amazonData.description ?? "A hard-copy book by Taiwo Olanrewaju.",
    };
  }

  return {
    title: "Book Not Found",
  };
}

export default async function BookSummaryPage({
  params,
  searchParams,
}: BookPageProps) {
  const { slug } = await params;
  const { type } = (await searchParams) ?? {};
  const isHardCopy = type === "hardcopy";

  const [{ data: storeData }, { data: amazonBook }] = await Promise.all([
    sanityFetch({
      query: BOOK_BY_SLUG_QUERY,
      params: { slug },
    }) as Promise<{ data: { tier?: string; book?: any } | null }>,
    sanityFetch({
      query: AMAZON_BOOK_BY_SLUG_QUERY,
      params: { slug },
    }) as Promise<{ data: AmazonBook | null }>,
  ]);

  if (!storeData?.book && !amazonBook) {
    notFound();
  }

  // Handle Amazon Hard Copy Book
  const shouldRenderAmazon = Boolean(
    isHardCopy ? (amazonBook || storeData?.book) : (amazonBook && !storeData?.book)
  );

  if (shouldRenderAmazon) {
    const bookTitle = amazonBook?.name ?? storeData?.book?.title ?? "";
    const coverUrl =
      amazonBook?.image ?? storeData?.book?.coverImage?.asset?.url;
    const coverAlt =
      amazonBook?.name ??
      storeData?.book?.coverImageAlt ??
      storeData?.book?.title ??
      bookTitle;
    const description =
      amazonBook?.description ?? storeData?.book?.summary ?? "";
    const bookId = amazonBook?._id ?? "hardcopy-book";
    const amazonLinks = amazonBook?.amazonLink ?? [];

    return (
      <div className="min-h-screen bg-white">
        <div className="container mx-auto max-w-4xl px-4 py-16">
          <Link href="/books">
            <Button
              variant="outline"
              className="mb-10 gap-2 text-sm font-semibold cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Books
            </Button>
          </Link>

          <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-2">
            {/* Cover */}
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl shadow-xl">
              {coverUrl ? (
                <Image
                  src={coverUrl}
                  alt={coverAlt}
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-charcoal via-black to-burgundy/60">
                  <Star className="w-14 h-14 text-gold fill-gold" />
                  <span className="text-[10px] uppercase tracking-widest font-black text-gold">
                    Hard Copy
                  </span>
                  <h4 className="text-sm font-bold text-white text-center leading-tight line-clamp-2 px-6">
                    {bookTitle}
                  </h4>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-gold text-charcoal">
                  Hard Copy
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  Amazon
                </Badge>
              </div>

              <h1 className="font-poppins text-3xl font-extrabold leading-tight text-charcoal md:text-4xl">
                {bookTitle}
              </h1>

              <p className="font-inter text-sm text-muted-foreground">
                By{" "}
                <span className="font-semibold text-charcoal">
                  Taiwo Olanrewaju
                </span>
              </p>

              {description && (
                <p className="font-inter text-base leading-relaxed text-muted-foreground whitespace-pre-line">
                  {description}
                </p>
              )}

              <div className="relative mt-2">
                <AmazonPurchaseDropdown
                  bookId={bookId}
                  amazonLinks={amazonLinks}
                  direction="down"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Handle Store Book (Free or Paid)
  const book = storeData!.book;
  const tier = storeData!.tier as string;
  const isFree = tier === "free";
  const coverUrl = book.coverImage?.asset?.url;

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto max-w-4xl px-4 py-16">
        <Link href="/books">
          <Button
            variant="outline"
            className="mb-10 gap-2 text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Books
          </Button>
        </Link>

        <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-2">
          {/* Cover */}
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl shadow-xl">
            {coverUrl ? (
              <Image
                src={coverUrl}
                alt={book.coverImageAlt || book.title}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div
                className={`absolute inset-0 flex items-center justify-center ${
                  isFree ? "bg-burgundy" : "bg-charcoal"
                }`}
              >
                <span className="text-sm font-semibold text-white/60">
                  No cover
                </span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap gap-2">
              <Badge
                className={
                  isFree
                    ? "bg-burgundy text-white"
                    : "bg-gold text-charcoal"
                }
              >
                {isFree ? "Free" : "Premium"}
              </Badge>

              {book.categories?.map((cat: any) => (
                <Badge
                  key={cat._id}
                  variant="secondary"
                  className="text-xs"
                >
                  {cat.title}
                </Badge>
              ))}
            </div>

            <h1 className="font-poppins text-3xl font-extrabold leading-tight text-charcoal md:text-4xl">
              {book.title}
            </h1>

            {book.author?.name && (
              <p className="font-inter text-sm text-muted-foreground">
                By{" "}
                <span className="font-semibold text-charcoal">
                  {book.author.name}
                </span>
              </p>
            )}

            {book.summary && (
              <p className="font-inter text-base leading-relaxed text-muted-foreground">
                {book.summary}
              </p>
            )}

            {!isFree && book.price && (
              <p className="text-2xl font-black text-gold">
                ${book.price}{" "}
                <span className="text-xs font-semibold text-muted-foreground">
                  CAD
                </span>
              </p>
            )}

            <BookSlugActionClient
              isFree={isFree}
              bookTitle={book.title}
              fileUrl={book.fileUrl}
              paymentLink={book.paymentLink}
              price={book.price}
            />
          </div>
        </div>
      </div>
    </div>
  );
}