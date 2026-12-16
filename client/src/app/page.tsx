import { FeatureGrid } from "@/components/HomePage/feature-grid";
import { FinalCta } from "@/components/HomePage/final-cta";
import { Hero } from "@/components/HomePage/hero";
import { HowItWorks } from "@/components/HomePage/how-it-works";
import { AlgorithmShowcase } from "@/components/HomePage/algorithm-showcase";
import { SiteFooter } from "@/components/HomePage/Footer";
import { SiteHeader } from "@/components/HomePage/Navbar";

const quickStats = [
  { value: "256-bit", label: "AES file keys" },
  { value: "2", label: "RSA key pairs per user" },
  { value: "6", label: "Security algorithms" },
  { value: "0", label: "Plaintext files stored" },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />

        <section className="border-b bg-muted/30">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
            {quickStats.map((stat) => (
              <div key={stat.label}>
                <p className="font-heading text-2xl font-semibold tracking-tight">
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        <FeatureGrid />
        <HowItWorks />
        <AlgorithmShowcase />

        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
