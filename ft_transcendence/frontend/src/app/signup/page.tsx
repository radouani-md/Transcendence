// FE-01: sends logged in users to /home.
import GuestOnly from "@/components/GuestOnly";
import Signup from "../../components/components-auth/Signup";

export default function SignupRoute() {
  return (
    // Only for visitors.
    <GuestOnly>
      <Signup />
    </GuestOnly>
  );
}