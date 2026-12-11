"use client";

import { useState } from "react";
import { Download, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import FreeEbookLeads from "@/components/forms/freeEbookLeads";
import PaidEbookLeads from "@/components/forms/paidEbookLeads";

interface BookSlugActionClientProps {
  isFree: boolean;
  bookTitle: string;
  fileUrl?: string | null;
  paymentLink?: string | null;
  price?: string | number | null;
}

export default function BookSlugActionClient({
  isFree,
  bookTitle,
  fileUrl,
  paymentLink,
  price,
}: BookSlugActionClientProps) {
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  return (
    <>
      <Button
        onClick={() =>
          isFree ? setShowDownloadModal(true) : setShowPurchaseModal(true)
        }
        className={`h-13 w-full gap-2 rounded-xl font-bold ${
          isFree
            ? "bg-burgundy text-white hover:bg-burgundy-light"
            : "bg-gold text-charcoal hover:bg-gold-light"
        }`}
      >
        {isFree ? (
          <>
            <Download className="h-4 w-4" />
            Get Free Download
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" />
            Purchase Now
          </>
        )}
      </Button>

      {/* Free eBook Download Lead Modal */}
      <FreeEbookLeads
        book={{ title: bookTitle, fileUrl }}
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
      />

      {/* Paid eBook Purchase Lead Modal */}
      <PaidEbookLeads
        book={{ title: bookTitle, price, paymentLink }}
        isOpen={showPurchaseModal}
        onClose={() => setShowPurchaseModal(false)}
      />
    </>
  );
}
