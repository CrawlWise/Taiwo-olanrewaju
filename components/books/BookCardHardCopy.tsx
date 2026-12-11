"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookCardHardCopyProps } from "@/types/book";
import { AmazonPurchaseDropdown } from "./AmazonPurchaseDropdown";

// ── Animation variants ────────────────────────────────────────────────────────
const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

// ── Component ─────────────────────────────────────────────────────────────────
export function BookCardHardCopy({ book }: BookCardHardCopyProps) {
  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="group flex flex-col h-full rounded-[32px] overflow-hidden border border-white/5 bg-charcoal shadow-xl hover:shadow-[0_20px_40px_rgba(212,175,55,0.08)] hover:border-gold/20 text-white transition-all duration-300"
    >
      {/* Book Cover */}
      <div className="relative w-full aspect-[3/2] overflow-hidden">
        {book.image ? (
          <>
            <Image
              src={book.image}
              alt={book.name}
              fill
              sizes="(max-width: 768px) 100vw, 480px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              priority={false}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
          </>
        ) : (
          /* Fallback cover */
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-charcoal via-black to-burgundy/60">
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
            <Star className="w-14 h-14 text-gold fill-gold z-10" />
            <span className="text-[10px] uppercase tracking-widest font-black text-gold z-10">
              Hard Copy
            </span>
            <h4 className="text-sm font-bold text-white text-center leading-tight line-clamp-2 z-10 px-6">
              {book.name}
            </h4>
            <div className="z-10 text-[9px] text-white/50">Taiwo Olanrewaju</div>
          </div>
        )}

        {/* Badges pinned to top */}
        <div className="absolute top-3 left-3 z-10">
          <Badge className="text-[10px] font-black uppercase tracking-widest bg-gold text-charcoal border-0">
            Hard Copy
          </Badge>
        </div>
        <div className="absolute top-3 right-3 z-10">
          <Badge className="text-[10px] font-black uppercase tracking-widest bg-white/10 backdrop-blur-sm text-white border-white/20">
            Amazon
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-6 lg:p-8">
        {/* Title */}
        <h3 className="text-xl font-bold font-poppins mb-3 tracking-tight group-hover:text-gold transition-colors duration-300 line-clamp-2 text-white">
          {book.name}
        </h3>

        {/* Description */}
        {book.description && (
          <p className="text-sm font-inter leading-relaxed mb-6 flex-1 line-clamp-3 text-white/60">
            {book.description}
          </p>
        )}

        {/* Purchase Button + Dropdown */}
        <div className="mt-auto pt-4 border-t border-dashed border-white/10">
          <div className="flex items-center gap-2">
            {book.slug && (
              <Link href={`/books/${book.slug}?type=hardcopy`}>
                <Button
                  variant="outline"
                  className="px-4 py-5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all duration-300 border-white/20 text-white hover:bg-white/5 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                </Button>
              </Link>
            )}

            <AmazonPurchaseDropdown
              bookId={book._id}
              amazonLinks={book.amazonLink}
              direction="up"
              className="flex-1"
              fallbackClassName="text-white/30"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
