import { signIn, useSession } from "next-auth/react";
import { useEffect } from "react";

import Dashboard from "@/components/dashboard/page";

export default function Home({ isOpen, closeInfo }) {
  const { status } = useSession();
  useEffect(() => {
    if (status === "unauthenticated") {
      signIn(); // Force sign in to hopefully resolve error
    }
  }, [status]);

  return (
    <>
      <Dashboard />
    </>
  );
}
