import { isAuthenticated } from "@/lib/auth/session";
import WalletPanel from "../components/wallet-panel";
import { redirect } from "next/navigation";
import Link from "next/link";
import Footer from "@/components/footer";

export default async function Home() {
  const { userId } = await isAuthenticated();
  if (!userId) return redirect("/login");

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <WalletPanel />
      </main>
      <Footer />
    </div>
  );
}
