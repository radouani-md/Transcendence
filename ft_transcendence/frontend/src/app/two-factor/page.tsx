// FE-01: sends logged in users to /home.
import GuestOnly from "@/components/GuestOnly";
import TwoFactor from "../../components/components-auth/TwoFactor";

export default function TwoFactorPage() {
  return (
    // Only for visitors.
    <GuestOnly>
    <main className="auth-background flex min-h-screen flex-col items-center justify-center p-6">
      <TwoFactor />
    </main>
    </GuestOnly>
  );
}