// "use client" allows this component to use React Context.
"use client";

// Import the authentication provider we created.
import { AuthProvider } from "@/context/AuthContext";

// Import React's type for the children passed to this component.
import type { ReactNode } from "react";

// Define the children that this component will wrap.
interface ProvidersProps {
  children: ReactNode;
}

// Make authentication available to all components inside Providers.
export default function Providers({ children }: ProvidersProps) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}
