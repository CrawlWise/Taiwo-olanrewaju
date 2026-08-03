"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BookCard } from "@/components/books/BookCard";
import { BookCardHardCopy } from "@/components/books/BookCardHardCopy";
import FreeEbookLeads from "@/components/forms/freeEbookLeads";
import PaidEbookLeads from "@/components/forms/paidEbookLeads";
import type { Book } from "@/types/book";
import { BooksClientProps } from "@/site-data/book";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

export default function BooksClient({ freeBooks, paidBooks, amazonBooks }: BooksClientProps) {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [purchaseBook, setPurchaseBook] = useState<Book | null>(null);

  return (
    <div className="flex flex-col min-h-screen bg-white overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative py-24 bg-gradient-burgundy text-white">
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_30%,var(--tw-color-gold)_0%,transparent_60%)] opacity-30" />
        </div>

        <div className="container relative z-10 mx-auto px-4 text-center max-w-4xl">
          <motion.div
            initial="initial"
            animate="animate"
            variants={fadeIn}
          >
            <Badge className="mb-6">Knowledge Library</Badge>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight font-poppins mb-8 leading-[1.1]">
              Tools to Build Your <br />
              <span className="text-gradient-gold">Financial Future.</span>
            </h1>
            <p className="text-xl md:text-2xl text-white/70 font-inter max-w-2xl mx-auto leading-relaxed">
              Practical, actionable knowledge distilled into comprehensive guides designed for long-term growth.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-24">
        {/* ==================== FREE BOOKS SECTION ==================== */}
        <div className="mb-24">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold font-poppins text-charcoal mb-4">Best Financial Guides</h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Explore our curated collection of free and premium guides, designed to empower you with the knowledge and strategies to achieve financial independence and build lasting wealth.
            </p>
          </div>

          {freeBooks.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-muted rounded-3xl">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-charcoal">No Free Books Available</h3>
              <p className="text-muted-foreground mt-2">Check back soon for new guides.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {freeBooks.map((book, idx) => (
                <BookCard
                  key={idx}
                  book={book}
                  onDownloadClick={(b) => setSelectedBook(b)}
                />
              ))}
            </div>
          )}
        </div>

        {/* ==================== PAID BOOKS SECTION ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Paid Books */}
          <div>
            {paidBooks.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-muted rounded-3xl">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-charcoal">
                  No Premium Books Available
                </h3>
                <p className="text-muted-foreground mt-2">
                  Check back soon for new premium guides.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-8">
                {paidBooks.map((book, idx) => (
                  <BookCard
                    key={idx}
                    book={book}
                    onPurchaseClick={(b) => setPurchaseBook(b)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Amazon Hard Copy */}
          <div>
            {amazonBooks && amazonBooks.length > 0 && (
              <div className="grid grid-cols-1 gap-8">
                {amazonBooks.map((book) => (
                  <BookCardHardCopy
                    key={book._id}
                    book={book}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Free eBook Download Modal Form Component */}
      <FreeEbookLeads
        book={selectedBook}
        isOpen={!!selectedBook}
        onClose={() => setSelectedBook(null)}
      />

      {/* Paid eBook Purchase Modal Form Component */}
      <PaidEbookLeads
        book={purchaseBook}
        isOpen={!!purchaseBook}
        onClose={() => setPurchaseBook(null)}
      />
    </div>
  );
}