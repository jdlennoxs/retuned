/* eslint-disable @next/next/no-img-element */
import { useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import posthog from "posthog-js";

interface UserInfoProps {
  openInfo: (isOpen: boolean) => void;
  isOpen: boolean;
}

const UserInfo = ({ openInfo }: UserInfoProps) => {
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  const userEmail = session?.user?.email;
  const userName = session?.user?.name;

  // Sync the authenticated user with PostHog (covers login and page refresh while logged in)
  useEffect(() => {
    if (status !== "authenticated" || !userId || !posthog.__loaded) return;
    if (posthog.get_distinct_id() === userId) return;
    posthog.identify(userId, {
      ...(userEmail ? { email: userEmail } : {}),
      ...(userName ? { name: userName } : {}),
    });
  }, [status, userId, userEmail, userName]);

  return (
    <>
      {status === "authenticated" ? (
        <div className="w-full bg-plum p-2 text-xl text-white">
          <div className="flex items-center justify-between">
            <div
              className="cursor-pointer"
              onClick={() => {
                openInfo(true);
              }}
            >
              Re:<span className="font-semibold">Tuned</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (posthog.__loaded) posthog.reset();
                  signOut();
                }}
              >
                Sign out
              </button>
              <img
                src={session?.user?.image || ""}
                width={36}
                height={36}
                alt=""
                className="rounded-full"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full bg-plum p-2 text-xl text-white">
          <div className="flex items-center justify-between">
            <div
              className="cursor-pointer"
              onClick={() => {
                openInfo(true);
              }}
            >
              Re:<span className="font-semibold">Tuned</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserInfo;
