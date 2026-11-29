
import Link from "next/link";
import Image from "next/image";

export default function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-32">

      {/* Background Image */}
      <Image
        src="/hero-football.png"
        alt="Football stadium"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/65" />

      {/* Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">

        <p className="mb-6 rounded-full border border-orange-400/40 bg-orange-400/10 px-5 py-2 text-sm font-semibold text-orange-400">
          YOUR FOOTBALL JOURNEY STARTS HERE
        </p>

        <h1 className="mb-6 text-5xl font-extrabold leading-tight text-white md:text-7xl">
          YOUR GAME.
          <br />
          <span className="italic text-[#F97316]">
            YOUR COMMUNITY.
          </span>
        </h1>

        <p className="mb-10 max-w-2xl text-lg leading-relaxed text-gray-200 md:text-xl">
          Connect with football fans, follow the game,
          share your passion and be part of a global community.
        </p>

        {/* Buttons */}
        <div className="flex flex-wrap justify-center gap-4">

          <Link
            href="/signup"
            className="rounded-lg bg-[#155DFB] px-8 py-4 font-bold text-white transition hover:bg-blue-700"
          >
            Join FanZone →
          </Link>

          <Link
            href="#matches"
            className="rounded-lg border border-white/50 px-8 py-4 font-bold text-white transition hover:bg-white/10"
          >
            Explore Matches
          </Link>

        </div>

        {/* Highlights */}
        <div className="mt-16 grid grid-cols-3 gap-8 text-white">

          <div>
            <h2 className="text-xl font-bold md:text-2xl">
              Discover
            </h2>
            <p className="mt-1 text-xs uppercase tracking-wider text-gray-300">
              Football
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold md:text-2xl">
              Follow
            </h2>
            <p className="mt-1 text-xs uppercase tracking-wider text-gray-300">
              Matches
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold md:text-2xl">
              Connect
            </h2>
            <p className="mt-1 text-xs uppercase tracking-wider text-gray-300">
              Community
            </p>
          </div>

        </div>

      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-center text-white">
        <p className="text-xs uppercase tracking-[0.2em]">
          Scroll
        </p>
        <span className="mt-2 block animate-bounce text-xl">
          ↓
        </span>
      </div>

    </section>
  );
}