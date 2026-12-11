"use client";
import Link from "next/link"

const Settings = () => {
  return (
    <div>
      <Link 
        href="/profile"
        className="text-[#0000d8]"
      >
        ← Back to Fan Profile
      </Link>

      <button
      >
        Save Changes
      </button>
    </div>
  );
};

export default Settings;