import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LoginForm from "./login-form";
import {
  ADMIN_COOKIE_NAME,
  isAdminAuthConfigured,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (!isDatabaseConfigured()) {
    return (
      <main className="admin-shell">
        <section className="admin-panel admin-login-panel">
          <h1>DATABASE NOT CONFIGURED</h1>
          <p>
            Set <code>DATABASE_URL</code> and <code>DIRECT_URL</code> first.
          </p>
        </section>
      </main>
    );
  }

  if (!isAdminAuthConfigured()) {
    return (
      <main className="admin-shell">
        <section className="admin-panel admin-login-panel">
          <h1>ADMIN AUTH NOT CONFIGURED</h1>
          <p>
            Set <code>ADMIN_PASSWORD</code> and <code>ADMIN_SESSION_SECRET</code> first.
          </p>
        </section>
      </main>
    );
  }

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (verifyAdminSessionToken(sessionToken)) {
    redirect("/admin");
  }

  return (
    <main className="admin-shell">
      <section className="admin-panel admin-login-panel">
        <p className="admin-kicker">PROTECTED ACCESS</p>
        <h1>ADMIN LOGIN</h1>
        <p>Enter admin password.</p>
        <LoginForm />
      </section>
    </main>
  );
}
