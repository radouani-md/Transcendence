
import Header from "@/components/Header";
import MobileHeader from "@/components/MobileHeader";
import Sidbar from "@/components/Sidbar";
import SidbarMobile from "@/components/SidbarMobile";
// FE-01: protection of the private pages.
import RequireAuth from "@/components/RequireAuth";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // FE-01: everything inside needs a logged in user.
    <RequireAuth>
    <div>
      <Sidbar />

      <div className="w-full min-w-0 lg:w-[calc(100%-268px)] lg:ml-67">
        <MobileHeader />

        <div className="hidden lg:block">
          <Header />
        </div>

        <main className="w-full min-w-0 min-h-screen pt-27 pb-20 lg:pt-20 lg:pb-0  bg-[#F3F4F6]">
          {children}
        </main>

        <SidbarMobile />
      </div>
    </div>
    </RequireAuth>
  );
}
