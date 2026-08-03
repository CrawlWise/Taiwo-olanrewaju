"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export interface PaidEbookLeadsProps {
  book: {
    title: string;
    price?: string | number | null;
    paymentLink?: string | null;
  } | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function PaidEbookLeads({
  book,
  isOpen,
  onClose,
}: PaidEbookLeadsProps) {
  const [purchaseName, setPurchaseName] = useState("");
  const [purchaseEmail, setPurchaseEmail] = useState("");
  const [purchasePhone, setPurchasePhone] = useState("");
  const [isPurchaseSubmitting, setIsPurchaseSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setPurchaseName("");
      setPurchaseEmail("");
      setPurchasePhone("");
    }
  }, [isOpen]);

  const onPurchaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;
    setIsPurchaseSubmitting(true);

    try {
      // Send lead email first
      const response = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: purchaseName,
          email: purchaseEmail,
          phone: purchasePhone,
          bookTitle: book.title,
          fileUrl: null,
          isPurchase: true,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        alert(
          data.error || "Failed to send confirmation email. Please try again."
        );
        setIsPurchaseSubmitting(false);
        return;
      }

      // Fire-and-forget: save purchase lead to Google Sheets workbook
      fetch("/api/excel-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: purchaseName,
          email: purchaseEmail,
          phone: purchasePhone,
          bookTitle: book.title,
        }),
      }).catch((err) => console.error("Excel upload error:", err));

      // Email confirmed sent — now redirect to PayPal
      if (book.paymentLink) {
        window.location.href = book.paymentLink;
      } else {
        onClose();
      }
    } catch {
      alert("Network error. Please check your connection and try again.");
      setIsPurchaseSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && book && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-[32px] border border-gold/20 bg-charcoal p-8 shadow-2xl md:p-10"
          >
            <button
              onClick={onClose}
              className="absolute right-6 top-6 rounded-full bg-white/10 p-2 text-white/80 transition-colors hover:bg-white/20"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-gold via-gold-light to-gold" />

            <Badge className="mb-4 border-gold/30 bg-gold/20 text-gold hover:bg-gold/30">
              Premium Purchase
            </Badge>
            <h3 className="mb-2 pr-8 font-poppins text-2xl font-bold text-white md:text-3xl">
              {book.title}
            </h3>
            <p className="mb-1 text-sm text-white/60">
              <span className="text-lg font-black text-gold">
                ${book.price || "49.99"}
              </span>
              <span className="ml-1 text-xs text-white/40">CAD</span>
            </p>
            <p className="mb-6 text-sm leading-relaxed text-white/50">
              Enter your details below &mdash; you&apos;ll be securely
              redirected to PayPal to complete your purchase.
            </p>

            <form onSubmit={onPurchaseSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="purchaseName"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/60"
                >
                  Your Name
                </label>
                <Input
                  id="purchaseName"
                  required
                  value={purchaseName}
                  onChange={(e) => setPurchaseName(e.target.value)}
                  placeholder="Enter your name"
                  className="h-12 rounded-xl border-white/10 bg-white/5 text-white placeholder:text-white/30 focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>
              <div>
                <label
                  htmlFor="purchaseEmail"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/60"
                >
                  Email Address
                </label>
                <Input
                  id="purchaseEmail"
                  type="email"
                  required
                  value={purchaseEmail}
                  onChange={(e) => setPurchaseEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="h-12 rounded-xl border-white/10 bg-white/5 text-white placeholder:text-white/30 focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>
              <div>
                <label
                  htmlFor="purchasePhone"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/60"
                >
                  Phone Number
                </label>
                <Input
                  id="purchasePhone"
                  type="tel"
                  required
                  value={purchasePhone}
                  onChange={(e) => setPurchasePhone(e.target.value)}
                  placeholder="e.g. +1 (123) 456-7890"
                  className="h-12 rounded-xl border-white/10 bg-white/5 text-white placeholder:text-white/30 focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>
              <Button
                type="submit"
                disabled={isPurchaseSubmitting}
                className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-charcoal shadow-lg hover:bg-gold-light disabled:opacity-75"
              >
                {isPurchaseSubmitting ? (
                  <>
                    Redirecting... <Loader2 className="h-5 w-5 animate-spin" />
                  </>
                ) : (
                  <>
                    Proceed to Checkout <ShoppingCart className="h-5 w-5" />
                  </>
                )}
              </Button>
              <p className="text-center text-[10px] font-bold uppercase tracking-widest text-white/30">
                Secured by PayPal
              </p>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
