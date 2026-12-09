type BrandLogoProps = {
  size?: "normal" | "small";
};

export default function BrandLogo({ size = "normal" }: BrandLogoProps) {
  const isSmall = size === "small";

  return (
    <div className={`flex flex-col items-center ${isSmall ? "gap-1" : "gap-2"}`}>
      <div className={`flex items-center justify-center rounded-xl bg-[#155DFB] ${isSmall ? "h-8 w-8" : "h-11 w-11"}`}>
        <svg
          width={isSmall ? 19 : 25}
          height={isSmall ? 19 : 25}
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M13 2 3 14h7l-1 8 12-12h-7l-1-8z" />
        </svg>
      </div>

      <div className={`${isSmall ? "text-[20px]" : "text-[28px]"} font-extrabold leading-none tracking-tight`}>
        <span className="text-black">Fan</span>
        <span className="text-[#F97316]">Zone</span>
      </div>
    </div>
  );
}