import { type Session } from "next-auth";
import { getSession, SessionProvider } from "next-auth/react";
import { type AppType } from "next/app";

import { trpc } from "../utils/trpc";

import Head from "next/head";
import UserInfo from "../components/UserInfo";
import "../styles/globals.css";
import { Suspense, useState } from "react";
import { VolumeSlider } from "@/components/VolumeSlider";
import usePersistQueryClient from "@/hooks/usePersistQueryClient";

const MyApp: AppType<{ session: Session | null }> = ({
  Component,
  pageProps: { session, ...pageProps },
}) => {
  const [isOpen, setIsOpen] = useState(false);
  // usePersistQueryClient();
  return (
    <SessionProvider session={session}>
      <Head>
        <title>Re:Wrap</title>
        <meta name="description" content="Match with new music just for you" />
        <link rel="icon" href="/favicon.svg" />
      </Head>
      <main className="grid grid-rows-[auto_1fr_auto] bg-[#504A6D]">
        <Suspense>
          <UserInfo openInfo={setIsOpen} isOpen={isOpen} />
          <Component {...pageProps} />
          <div className="self-end justify-self-end p-2">
            <VolumeSlider />
            <span className="text-xs text-white">Created by Jack Scott</span>
          </div>
        </Suspense>
      </main>
    </SessionProvider>
  );
};

MyApp.getInitialProps = async ({ ctx }) => {
  return {
    session: await getSession(ctx),
  };
};

export default trpc.withTRPC(MyApp);
