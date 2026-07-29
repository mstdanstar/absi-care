import NavBar from "@/components/NavBar";
import { requireUser } from "@/lib/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();
  return (
    <div className="flex flex-col min-h-full flex-1">
      <NavBar />
      <main className="mx-auto w-full max-w-5xl px-4 py-8 flex-1">
        {children}
      </main>
    </div>
  );
}
