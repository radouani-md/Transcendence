
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#111827] px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">

        <div className="grid gap-10 border-b border-gray-700 pb-10 md:grid-cols-3">
            <p className="mt-4 max-w-xs text-sm leading-6 text-gray-400">
              Your game. Your community. Connect with football fans
              and stay close to everything happening in football.
            </p>

          {/* Navigation */}
          <div>
            <h3 className="mb-4 font-bold">Explore</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li>
                <Link href="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              
              <li>
                <Link href="/#featured-matches" className="transition hover:text-white">
                  Matches
                </Link>
              </li>
              
              <li>
                <Link href="/#standings" className="transition hover:text-white">
                  Standings
                </Link>
              </li>
              
              <li>
                <Link href="/login" className="transition hover:text-white">
                  Log In
                </Link>
              </li>
              
              <li>
                <Link href="/signup" className="transition hover:text-white">
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="mb-4 font-bold">Legal</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li>
                <Link href="/terms" className="transition hover:text-white">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition hover:text-white">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Copyright */}
        <div className="pt-6 text-center text-sm text-gray-400">
          © 2027 FanZone. All rights reserved.
        </div>

      </div>
    </footer>
  );
}