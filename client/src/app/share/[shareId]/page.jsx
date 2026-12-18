import { ShareView } from "./share-view";

export const metadata = {
  title: "Shared file",
};

export default async function SharePage({ params }) {
  const { shareId } = await params;

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
      <ShareView shareId={shareId} />
    </main>
  );
}
