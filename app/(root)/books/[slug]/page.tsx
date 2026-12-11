import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

import { sanityFetch } from "@/sanity/live";
import { client } from "@/sanity/client";
import { BOOK_BY_SLUG_QUERY, ALL_BOOK_SLUGS_QUERY } from "@/sanity/queries";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import BookSlugActionClient from "./BookSlugActionClient";

interface BookPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const stores = await client.fetch<Array<{ slugs: string[] }>>(
    ALL_BOOK_SLUGS_QUERY
  );

  return (
    stores?.flatMap((store) =>
      (store.slugs ?? []).map((slug) => ({
        slug,
      }))
    ) ?? []
  );
}

export async function generateMetadata({
  params,
}: BookPageProps): Promise<Metadata> {
  const { slug } = await params;

  const { data } = (await sanityFetch({
    query: BOOK_BY_SLUG_QUERY,
    params: { slug },
  })) as { data: { tier?: string; book?: any } | null };

  if (!data?.book) {
    return {
      title: "Book Not Found",
    };
  }

  return {
    title: `${data.book.title} | Taiwo Olanrewaju`,
    description:
      data.book.summary ?? "A financial guide by Taiwo Olanrewaju.",
  };
}

export default async function BookSummaryPage({
  params,
}: BookPageProps) {
  const { slug } = await params;

  const { data } = (await sanityFetch({
    query: BOOK_BY_SLUG_QUERY,
    params: { slug },
  })) as { data: { tier?: string; book?: any } | null };

  if (!data?.book) {
    notFound();
  }

  const book = data.book;
  const tier = data.tier as string;
  const isFree = tier === "free";
  const coverUrl = book.coverImage?.asset?.url;

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto max-w-4xl px-4 py-16">
        <Link href="/books">
          <Button
            variant="outline"
            className="mb-10 gap-2 text-sm font-semibold"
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
