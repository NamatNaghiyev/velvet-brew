import { chatGPTSignOutPath } from "../chatgpt-auth";
import Link from "next/link";
import { listProducts } from "../../db/catalog";
import { requireAdminPage } from "../../lib/admin-auth";
import AdminClient from "./admin-client";
import "./admin.css";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdminPage();

  if (!admin) {
    return (
      <main className="admin-denied">
        <div>
          <span>403</span>
          <h1>Bu panel başqa administratora məxsusdur.</h1>
          <p>Velvet Brew idarəetmə panelinə yalnız ilk təsdiqlənmiş sahib daxil ola bilər.</p>
          <Link href="/">Sayta qayıt</Link>
        </div>
      </main>
    );
  }

  const products = await listProducts(true);

  return (
    <AdminClient
      initialProducts={products}
      adminName="Ləman"
      adminEmail="lemanisazade32@gmail.com"
      adminPhone="050 708 36 01"
      adminInstagram="@it.with.laman"
      signOutHref={chatGPTSignOutPath("/")}
    />
  );
}
