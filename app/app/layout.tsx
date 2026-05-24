import { AppShell } from "@/components/app-shell";
import { listCarteiras } from "@/features/cadastros/queries";

export default async function Layout({ children }: { children: React.ReactNode }) {
  let carteiras: any[] = [];
  try {
    carteiras = await listCarteiras();
  } catch {
    carteiras = [];
  }

  return <AppShell carteiras={carteiras}>{children}</AppShell>;
}
