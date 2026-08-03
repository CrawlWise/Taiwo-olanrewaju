"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, ShieldCheck, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export interface FreeEbookLeadsProps {
  book: {
    title: string;
    fileUrl?: string | null;
  } | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function FreeEbookLeads({
  book,
  isOpen,
  onClose,
}: FreeEbookLeadsProps) {
  const [downloadName, setDownloadName] = useState("");
  const [downloadEmail, setDownloadEmail] = useState("");
  const [downloadPhone, setDownloadPhone] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsSuccess(false);
      setDownloadName("");
      setDownloadEmail("");
      setDownloadPhone("");
    }
  }, [isOpen]);

  const onDownloadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;
    setIsDownloading(true);

    try {
      const response = await fetch("/api/download", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: downloadName,
          email: downloadEmail,
          phone: downloadPhone,
          bookTitle: book.title,
          fileUrl: book.fileUrl || null,
        }),
      });

      if (response.ok) {
        setIsSuccess(true);

        // Fire-and-forget: save lead to Google Sheets workbook
        fetch("/api/excel-upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: downloadName,
            email: downloadEmail,
            phone: downloadPhone,
            bookTitle: book.title,
          }),
        }).catch((err) => console.error("Excel upload error:", err));
      } else {
        const data = await response.json();
        alert(
          data.error || "Failed to process download request. Please try again."
        );
      }
    } catch (error) {
      console.error("Failed to submit download notification:", error);
      alert("Network error. Please check your connection and try again.");
    } finally {
      setIsDownloading(false);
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
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-[32px] border border-burgundy/10 bg-white p-8 shadow-2xl md:p-10"
          >
            <button
              onClick={onClose}
              className="absolute right-6 top-6 rounded-full bg-muted p-2 text-charcoal/80 transition-colors hover:bg-muted-foreground/10"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>

            {isSuccess ? (
              <div className="space-y-6 py-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-burgundy/10 bg-burgundy/5 text-burgundy">
                  <ShieldCheck className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-poppins text-2xl font-bold text-charcoal">
                    eBook Sent Successfully!
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    We have sent your copy of <br />
                    <strong className="font-semibold text-burgundy">
                      &quot;{book.title}&quot;
                    </strong>{" "}
                    <br />
                    to{" "}
                    <span className="font-medium text-charcoal underline decoration-burgundy decoration-2">
                      {downloadEmail}
                    </span>
                    .
                  </p>
                </div>
                <p className="border-t border-muted/50 pt-2 text-xs leading-relaxed text-muted-foreground/75">
                  Please check your inbox (and your spam/promotions folder)
                  within a few minutes to access your eBook.
                </p>
                <Button
                  onClick={onClose}
                  className="mt-4 h-12 w-full rounded-xl bg-burgundy font-bold text-white hover:bg-burgundy-light"
                >
                  Done
                </Button>
              </div>
            ) : (
              <>
                <Badge className="mb-4">Free eBook Download</Badge>
                <h3 className="mb-3 pr-8 text-center font-poppins text-xl font-bold text-charcoal">
                  {book.title}
                </h3>
                <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
                  Enter your details below to receive your complimentary copy
                  securely in your email inbox.
                </p>

                <form onSubmit={onDownloadSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="downloaderName"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal"
                    >
                      Your Name
                    </label>
                    <Input
                      id="downloaderName"
                      required
                      value={downloadName}
                      onChange={(e) => setDownloadName(e.target.value)}
                      placeholder="Enter your name"
                      className="h-12 rounded-xl border-border/80 focus:border-burgundy focus:ring-1 focus:ring-burgundy"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="downloaderEmail"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal"
                    >
                      Email Address
                    </label>
                    <Input
                      id="downloaderEmail"
                      type="email"
                      required
                      value={downloadEmail}
                      onChange={(e) => setDownloadEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="h-12 rounded-xl border-border/80 focus:border-burgundy focus:ring-1 focus:ring-burgundy"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="downloaderPhone"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal"
                    >
                      Phone Number
                    </label>
                    <Input
                      id="downloaderPhone"
                      type="tel"
                      required
                      value={downloadPhone}
                      onChange={(e) => setDownloadPhone(e.target.value)}
                      placeholder="e.g. +1 (123) 456-7890"
                      className="h-12 rounded-xl border-border/80 focus:border-burgundy focus:ring-1 focus:ring-burgundy"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isDownloading}
                    className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-burgundy text-base font-bold text-white shadow-lg hover:bg-burgundy-light disabled:opacity-75"
                  >
                    {isDownloading ? (
                      <>
                        Sending... <Loader2 className="h-5 w-5 animate-spin" />
                      </>
                    ) : (
                      <>
                        Send My eBook <Download className="h-5 w-5" />
                      </>
                    )}
                  </Button>
                  <p className="text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Sent securely to your email address
                  </p>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
