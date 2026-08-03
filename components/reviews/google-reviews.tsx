"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Quote, Loader2, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GoogleReviewTypes } from "@/types/home"

export default function GoogleReviews() {
  const [reviews, setReviews] = useState<GoogleReviewTypes[]>([]);
  const [rating, setRating] = useState<number>(5.0);
  const [loading, setLoading] = useState<boolean>(true);
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [error, setError] = useState<string | null>(null);

  const VISIBLE = 3; // cards visible at once on desktop

  useEffect(() => {
    async function fetchGoogleReviews() {
      try {
        setLoading(true);

        const response = await fetch("/api/google-review", {
          cache: "no-store",
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to fetch Google reviews");
        }

        const data = await response.json();

        const googleReviews: GoogleReviewTypes[] = data.reviews ?? [];
        const googleRating: number = data.rating ?? 5;

        setReviews(googleReviews);
        setRating(googleRating);
      } catch (error) {
        console.error("Failed to fetch Google reviews:", error);

        // Optional: reset state if the request fails
        setReviews([]);
        setRating(5);
      } finally {
        setLoading(false);
      }
    }

    fetchGoogleReviews();
  }, []);

  const total = reviews.length;
  const maxIndex = Math.max(0, total - VISIBLE);

  function prev() {
    setDirection("left");
    setCurrent((c) => Math.max(0, c - 1));
  }

  function next() {
    setDirection("right");
    setCurrent((c) => Math.min(maxIndex, c + 1));
  }

  const variants = {
    enter: (dir: string) => ({
      x: dir === "right" ? 60 : -60,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: string) => ({
      x: dir === "right" ? -60 : 60,
      opacity: 0,
    }),
  };

  const visibleReviews = reviews.slice(current, current + VISIBLE);

  return (
    <section className="py-24 bg-warm-beige/20 relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge className="mb-4">Client Testimonials</Badge>
          <h2 className="text-4xl md:text-5xl font-bold font-poppins text-charcoal mb-4">
            What Our Clients Say on Google
          </h2>
          <div className="flex items-center justify-center gap-3 mt-4">
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-black/5">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span className="font-bold text-charcoal text-sm">{rating.toFixed(1)}</span>
              <div className="flex text-gold">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground font-medium">Google Reviews</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="w-8 h-8 text-burgundy animate-spin" />
          </div>
        ) : (
          <div className="max-w-6xl mx-auto">
            <div className="relative overflow-hidden">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={current}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                  {visibleReviews.map((review) => (
                    <Card
                      key={review.name}
                      className="h-full border-none shadow-premium hover:shadow-2xl transition-all duration-300 bg-white p-8 rounded-3xl flex flex-col justify-between group"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            {review.authorAttribution?.photoUri ? (
                              <Image
                                src={review.authorAttribution.photoUri}
                                alt={review.authorAttribution.displayName}
                                width={44}
                                height={44}
                                className="rounded-full object-cover border border-muted"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-full bg-burgundy/10 text-burgundy font-bold flex items-center justify-center text-lg">
                                {review.authorAttribution?.displayName?.charAt(0).toUpperCase() ??
                                  "G"}
                              </div>
                            )}

                            <div>
                              <h4 className="font-bold text-charcoal font-poppins text-base leading-snug">
                                {review.authorAttribution?.displayName ?? "Google User"}
                              </h4>

                              <p className="text-xs text-muted-foreground">
                                {review.relativePublishTimeDescription}
                              </p>
                            </div>
                          </div>

                          <Quote className="w-8 h-8 text-burgundy/15 group-hover:text-burgundy/30 transition-colors shrink-0" />
                        </div>

                        <div className="flex text-gold mb-4 gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${star <= review.rating
                                ? "fill-current text-gold"
                                : "text-muted"
                                }`}
                            />
                          ))}
                        </div>

                        <p className="text-muted-foreground text-sm leading-relaxed line-clamp-5">
                          &ldquo;{review.text?.text ?? "No review text available."}&rdquo;
                        </p>
                      </div>

                      {review.authorAttribution?.uri && (
                        <div className="mt-6 pt-4 border-t border-muted/50">
                          <a
                            href={review.authorAttribution.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-burgundy font-medium hover:underline"
                          >
                            View on Google
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}
                    </Card>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-center gap-4 mt-10">
              <button
                onClick={prev}
                disabled={current === 0}
                aria-label="Previous reviews"
                className="w-12 h-12 rounded-full border border-burgundy/20 bg-white text-burgundy flex items-center justify-center shadow-sm hover:bg-burgundy hover:text-white hover:border-burgundy transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex gap-2">
                {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setDirection(i > current ? "right" : "left");
                      setCurrent(i);
                    }}
                    aria-label={`Go to review ${i + 1}`}
                    className={`rounded-full transition-all duration-200 ${i === current
                      ? "w-6 h-2.5 bg-burgundy"
                      : "w-2.5 h-2.5 bg-burgundy/20 hover:bg-burgundy/40"
                      }`}
                  />
                ))}
              </div>

              <button
                onClick={next}
                disabled={current >= maxIndex}
                aria-label="Next reviews"
                className="w-12 h-12 rounded-full border border-burgundy/20 bg-white text-burgundy flex items-center justify-center shadow-sm hover:bg-burgundy hover:text-white hover:border-burgundy transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
