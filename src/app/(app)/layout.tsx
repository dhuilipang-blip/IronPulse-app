import { Sidebar } from "@/components/sidebar";
import { getServerAuthSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerAuthSession();
  if (!session) redirect("/login");
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <main className="flex-1 min-w-0 lg:ml-[260px]">
        <div className="px-4 sm:px-6 lg:px-10 py-6 lg:py-10 max-w-[1600px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
