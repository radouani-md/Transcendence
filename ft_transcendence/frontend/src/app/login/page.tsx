// FE-01: sends logged in users to /home.
import GuestOnly from "@/components/GuestOnly";
import Login from "../../components/components-auth/Login";

export default function LoginRoute() {
  return (
    // Only for visitors.
    <GuestOnly>
      <Login />
    </GuestOnly>
  );
}