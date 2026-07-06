import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "TEACHER" && user.role !== "ADMIN")) redirect("/login");

  return (
    <div className="flex min-h-screen">
      <AdminSidebar name={user.fullName} />
      <div className="flex flex-1 flex-col p-6">
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
