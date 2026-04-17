import type { Metadata } from "next";

import { Card } from "@/components/ui/primitives";
import { ageGroups, sizeGuide } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Size Guide",
};

export default function SizeGuidePage() {
  return (
    <div className="page-shell space-y-8 py-10">
      <div>
        <p className="subtle-kicker">Sizing</p>
        <h1 className="section-heading mt-2">EU / US / MN Size Guide</h1>
      </div>
      {ageGroups.map((group) => (
        <Card key={group.value} className="overflow-hidden p-0">
          <div className="border-b border-primary/10 px-6 py-5">
            <h2 className="font-heading text-2xl font-extrabold">
              {group.emoji} {group.labelEn}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-primary/6">
                <tr>
                  <th className="px-6 py-4 font-semibold">EU</th>
                  <th className="px-6 py-4 font-semibold">US</th>
                  <th className="px-6 py-4 font-semibold">MN Foot Length</th>
                </tr>
              </thead>
              <tbody>
                {sizeGuide[group.value].map((row) => (
                  <tr key={`${group.value}-${row.eu}`} className="border-t border-primary/10">
                    <td className="px-6 py-4">{row.eu}</td>
                    <td className="px-6 py-4">{row.us}</td>
                    <td className="px-6 py-4">{row.mn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}
    </div>
  );
}
