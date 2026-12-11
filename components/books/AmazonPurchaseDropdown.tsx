"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ShoppingCart, MapPin, ChevronDown, ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AmazonStoreLink } from "@/types/book";
import { FLAG_MAP } from "@/site-data/book";

function getFlag(name: string): string {
  const key = name.toLowerCase().trim();
  return FLAG_MAP[key] ?? "🛒";
}

const dropdownVariantsUp: Variants = {
  hidden: {
    opacity: 0,
    y: -8,
    scale: 0.96,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.96,
    transition: {
      duration: 0.15,
    },
  },
};

const dropdownVariantsDown: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
    scale: 0.96,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },
  exit: {
    opacity: 0,
    y: 8,
    scale: 0.96,
    transition: {
      duration: 0.15,
    },
  },
};

interface AmazonPurchaseDropdownProps {
  bookId: string;
  amazonLinks?: AmazonStoreLink[];
  direction?: "up" | "down";
  className?: string;
  buttonClassName?: string;
  fallbackClassName?: string;
}

export function AmazonPurchaseDropdown({
  bookId,
  amazonLinks = [],
  direction = "down",
  className = "",
  buttonClassName = "",
  fallbackClassName = "text-muted-foreground",
}: AmazonPurchaseDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const hasLinks = amazonLinks && amazonLinks.length > 0;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const isDown = direction === "down";

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <Button
        id={`amazon-purchase-btn-${bookId}`}
        onClick={() => setIsOpen((prev) => !prev)}
        disabled={!hasLinks}
        className={`w-full px-5 py-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-[1.03] active:scale-[0.98] bg-gold hover:bg-gold-light text-charcoal shadow-md hover:shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${buttonClassName}`}
      >
        <ShoppingCart className="w-4 h-4" />
        Purchase on Amazon
        <ChevronDown
          className={`w-4 h-4 ml-1 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </Button>

      {/* Location Picker Dropdown */}
      <AnimatePresence>
        {isOpen && hasLinks && (
          <motion.div
            key="amazon-dropdown"
            variants={isDown ? dropdownVariantsDown : dropdownVariantsUp}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`absolute ${
              isDown ? "top-full mt-2" : "bottom-full mb-2"
            } left-0 right-0 z-50 bg-[#1a1a2e] border border-gold/20 rounded-2xl shadow-2xl overflow-hidden`}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-gold" />
                <span className="text-[11px] uppercase tracking-widest font-black text-gold">
                  Choose Your Region
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 text-white/40 hover:text-white/80 transition-colors"
                aria-label="Close region picker"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Store Links */}
            <ul className="py-2 max-h-60 overflow-y-auto">
              {amazonLinks.map((link, idx) => (
                <li key={idx}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-white/5 transition-colors group/item"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl leading-none">
                        {getFlag(link.name)}
                      </span>
                      <span className="text-sm font-semibold text-white group-hover/item:text-gold transition-colors">
                        {link.name}
                      </span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-white/30 group-hover/item:text-gold transition-colors flex-shrink-0" />
                  </a>
                </li>
              ))}
            </ul>

            {/* Footer note */}
            <div className="px-4 py-2.5 border-t border-white/10 bg-white/[0.02]">
              <p className="text-[10px] text-white/30 text-center font-medium uppercase tracking-widest">
                Opens Amazon in a new tab
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* No links fallback */}
      {!hasLinks && (
        <p className={`text-[10px] text-center mt-2 uppercase tracking-widest ${fallbackClassName}`}>
          Purchase links coming soon
        </p>
      )}
    </div>
  );
}
