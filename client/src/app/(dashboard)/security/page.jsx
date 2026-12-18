import Link from "next/link";
import { ArrowRight, ShieldCheck, } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { AlgorithmIcon } from "@/components/security/algorithm-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, } from "@/components/ui/card";
import { securityAlgorithms } from "@/lib/security-algorithms";
export const metadata = {
    title: "Security Center",
};
export default function SecurityPage() {
    return (<div className="space-y-6">
      <PageHeader title="Security Center" description="See how each cryptographic algorithm protects your vault, and where it runs."/>

      <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-background to-background">
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
            <ShieldCheck className="size-6"/>
          </span>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-lg font-semibold">
                Security by design
              </h2>
              <Badge variant="outline">Current implementation</Badge>
            </div>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
              Argon2id and AES-256-GCM protect real accounts and files. RSA-OAEP
              and Diffie-Hellman are educational demos and are not used for vault
              file keys.
            </p>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-semibold">
              Algorithm responsibilities
            </h2>
            <p className="text-sm text-muted-foreground">
              Four algorithms, each with one clear job.
            </p>
          </div>
          <Badge variant="secondary">4 algorithms</Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {securityAlgorithms.map((algorithm) => (<Card key={algorithm.id} size="sm" className="h-full">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <AlgorithmIcon id={algorithm.id}/>
                  <Badge variant="outline">{algorithm.status}</Badge>
                </div>
                <CardDescription className="mt-2 uppercase tracking-wide">
                  {algorithm.purpose}
                </CardDescription>
                <CardTitle>{algorithm.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <p className="text-sm text-muted-foreground">
                  {algorithm.description}
                </p>
                {algorithm.demoHref ? (<Button variant="outline" size="sm" asChild>
                    <Link href={algorithm.demoHref}>
                      Open demo
                      <ArrowRight />
                    </Link>
                  </Button>) : null}
              </CardContent>
              <CardFooter className="justify-between border-t bg-transparent">
                <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Runs on
                </span>
                <span className="text-xs font-medium">{algorithm.location}</span>
              </CardFooter>
            </Card>))}
        </div>
      </section>

      <div className="flex items-start gap-2 rounded-xl border border-dashed bg-muted/20 p-4 text-xs text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary"/>
        <p>
          Active algorithms protect accounts, files, and shares. Demo-only
          algorithms show the underlying cryptography; they do not secure vault
          data.
        </p>
      </div>
    </div>);
}
