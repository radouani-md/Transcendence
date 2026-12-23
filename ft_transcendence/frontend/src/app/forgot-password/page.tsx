// FE-01: sends logged in users to /home.
import GuestOnly from "@/components/GuestOnly";
// Component with the form.
import ForgotPassword from "@/components/components-auth/ForgotPassword";

// Page /forgot-password.
export default function ForgotPasswordPage() {
  return (
    // Only for visitors.
    <GuestOnly>
      <ForgotPassword />
    </GuestOnly>
  );
}
