// FE-01: sends logged in users to /home.
import GuestOnly from "@/components/GuestOnly";
import Navbar from "../components/components-auth/Navbar";
import HeroSection from "../components/components-auth/HeroSection"
import StandingsPreview from "../components/components-auth/StandingsPreview";
import Footer from "../components/components-auth/Footer";

export default function Home() {
  return (
    // Landing page, only for visitors.
    <GuestOnly>
    <main>
      <Navbar />
      <HeroSection />
      <StandingsPreview />
      <Footer />
    </main>
    </GuestOnly>
  );
}