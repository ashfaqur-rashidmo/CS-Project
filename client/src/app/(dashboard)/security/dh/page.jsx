import { PageHeader } from "@/components/page-header";
import { DhDemo } from "@/components/security/dh";
export const metadata = {
    title: "Diffie-Hellman",
};
export default function DiffieHellmanPage() {
    return (<div className="space-y-6">
      <PageHeader title="Diffie-Hellman" description="Run a browser Alice / Express backend Bob exchange: only public keys are exchanged, and matching SHA-256 shared-secret fingerprints confirm both sides agree without showing private values."/>
      <DhDemo />
    </div>);
}
