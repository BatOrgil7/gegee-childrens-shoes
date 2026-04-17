import type { Metadata } from "next";
import { Facebook, MapPin, PhoneCall } from "lucide-react";

import { ContactInquiryForm } from "@/components/ui/forms";
import { Card } from "@/components/ui/primitives";
import { siteConfig } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <div className="page-shell grid gap-8 py-10 xl:grid-cols-[0.9fr_1.1fr]">
      <div className="space-y-6">
        <div>
          <p className="subtle-kicker">Contact</p>
          <h1 className="section-heading mt-2">Visit or message us</h1>
        </div>
        <Card className="space-y-4 p-6">
          <div className="flex items-center gap-3">
            <PhoneCall className="h-5 w-5 text-primary" />
            <a href={`tel:${siteConfig.phone}`} className="font-semibold">
              {siteConfig.phone}
            </a>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-primary" />
            <p className="font-semibold">{siteConfig.location}</p>
          </div>
          <div className="flex items-center gap-3">
            <Facebook className="h-5 w-5 text-primary" />
            <a href={siteConfig.facebookUrl} target="_blank" rel="noreferrer" className="font-semibold">
              Facebook page
            </a>
          </div>
        </Card>
        <Card className="overflow-hidden p-2">
          <iframe
            title="UB MART map"
            src={`https://www.google.com/maps?q=${encodeURIComponent(siteConfig.location)}&output=embed`}
            className="h-[320px] w-full rounded-[24px]"
            loading="lazy"
          />
        </Card>
      </div>
      <ContactInquiryForm />
    </div>
  );
}
