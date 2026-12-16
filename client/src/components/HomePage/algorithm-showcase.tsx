import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AlgorithmIcon } from "@/components/security/algorithm-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { securityAlgorithms } from "@/lib/security-algorithms";
import { SectionHeading } from "./section-heading";

/** Landing page overview of the six planned algorithms. */
export function AlgorithmShowcase() {
  return (
    <section
      id="security"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8"
    >
      <SectionHeading
        eyebrow="Security architecture"
        title="Six algorithms. Six clear jobs."
        description="Password hashing, encryption, key protection, integrity, identity, and key exchange are handled separately and deliberately."
      />

      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {securityAlgorithms.map((algorithm) => (
          <Card key={algorithm.id} size="sm">
            <CardContent className="flex gap-3">
              <AlgorithmIcon id={algorithm.id} />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {algorithm.purpose}
                </p>
                <p className="font-medium">{algorithm.name}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {algorithm.description}
                </p>
              </div>
              <Badge variant="outline" className="h-fit shrink-0">
                {algorithm.status}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <Button variant="outline" asChild>
          <Link href="/security">
            Open the Security Center
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
