import { PageHeader } from "@/components/page-header";
import { RsaDemo } from "@/components/security/rsa";
export const metadata = {
    title: "RSA Encryption",
};
export default function RsaEncryptionPage() {
    return (<div className="space-y-6">
      <PageHeader title="RSA Encryption" description="Generate an RSA-2048 key pair in your browser, then encrypt and decrypt short text with RSA-OAEP and SHA-256. This browser-only demo keeps keys in memory and limits plaintext to 190 bytes."/>
      <RsaDemo />
    </div>);
}
