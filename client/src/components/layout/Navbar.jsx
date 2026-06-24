import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  Bell,
  Trash2,
} from "lucide-react";

import { io } from "socket.io-client";

import { useAuth } from "../../context/AuthContext";

import {
  getNotifications,
  markNotificationsRead,
  clearNotifications,
} from "../../services/notificationService";

const SOCKET_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

const socket = io(SOCKET_URL, {
  withCredentials: true,
});

const publicLinks = [
  {
    label: "Discover",
    to: "/explore",
  },

  {
    label: "Collab",
    to: "/collab",
  },

  {
    label: "Market",
    to: "/market",
  },
];

const privateLinks = [
  {
    label: "Messages",
    to: "/messages",
  },
];

function Navbar() {
  const { user, logout } =
    useAuth();

  const navigate =
    useNavigate();

  const [notifications,
    setNotifications] =
    useState([]);

  const [openNotifications,
    setOpenNotifications] =
    useState(false);

  const authUser =
    user?.user || user;

  const currentUserId =
    authUser?._id ||
    authUser?.id;

  const unreadCount =
    useMemo(() => {
      return notifications.filter(
        (item) => !item.read
      ).length;
    }, [notifications]);

  /*
    LOAD NOTIFICATIONS
  */

  useEffect(() => {
    if (!currentUserId)
      return;

    const loadNotifications =
      async () => {
        try {
          const data =
            await getNotifications();

          setNotifications(data);
        } catch (error) {
          console.log(
            "Notification load failed"
          );
        }
      };

    loadNotifications();
  }, [currentUserId]);

  /*
    SOCKETS
  */

  useEffect(() => {
    if (!currentUserId)
      return;

    socket.emit(
      "join_user_room",
      currentUserId
    );

    socket.on(
      "new_notification",
      (notification) => {
        setNotifications((prev) =>
          [notification, ...prev].slice(
            0,
            50
          )
        );
      }
    );

    return () => {
      socket.off(
        "new_notification"
      );
    };
  }, [currentUserId]);

  const handleLogoClick = (
    event
  ) => {
    event.preventDefault();

    navigate(
      user
        ? "/dashboard"
        : "/"
    );
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleNotificationToggle =
    async () => {
      const nextState =
        !openNotifications;

      setOpenNotifications(
        nextState
      );

      if (
        nextState &&
        unreadCount > 0
      ) {
        try {
          await markNotificationsRead();

          setNotifications((prev) =>
            prev.map((item) => ({
              ...item,
              read: true,
            }))
          );
        } catch (error) {
          console.log(
            "Failed to mark notifications read"
          );
        }
      }
    };

  const handleClearNotifications =
    async () => {
      try {
        await clearNotifications();

        setNotifications([]);
      } catch (error) {
        console.log(
          "Failed to clear notifications"
        );
      }
    };

  return (
    <header className="fixed left-0 top-0 z-50 w-full border-b border-white/5 bg-black/40 backdrop-blur-xl">
      <nav className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-6 lg:px-10">

        {/* LOGO */}

        <Link
          to={
            user
              ? "/dashboard"
              : "/"
          }
          onClick={
            handleLogoClick
          }
          className="anthem-title text-3xl tracking-[0.35em] text-white transition hover:text-[#b32026]"
        >
          ANTHEM
        </Link>

        {/* LINKS */}

        <div className="hidden items-center gap-10 md:flex">
          {[
            ...publicLinks,
            ...(user
              ? privateLinks
              : []),
          ].map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className={({
                isActive,
              }) =>
                `text-xs uppercase tracking-[0.35em] transition ${
                  isActive
                    ? "text-[#b32026]"
                    : "text-white/60 hover:text-white"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* RIGHT */}

        {user ? (
          <div className="relative flex items-center gap-4">

            {/* NOTIFICATION BUTTON */}

            <button
              type="button"
              onClick={
                handleNotificationToggle
              }
              className="relative grid h-12 w-12 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/65 transition hover:border-[#971b20]/50 hover:bg-[#971b20]/15 hover:text-white"
            >
              <Bell size={18} />

              {unreadCount >
                0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#b32026] px-1 text-[10px] font-bold text-white shadow-[0_0_25px_rgba(179,32,38,.7)]">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* DROPDOWN */}

            {openNotifications && (
              <div className="absolute right-0 top-16 w-[360px] overflow-hidden rounded-[1.8rem] border border-white/10 bg-[#050505]/95 shadow-[0_30px_80px_rgba(0,0,0,.65)] backdrop-blur-2xl">

                {/* HEADER */}

                <div className="flex items-center justify-between border-b border-white/10 p-5">
                  <div>
                    <p className="text-xs uppercase tracking-[0.4em] text-[#b32026]">
                      Society Signals
                    </p>

                    <h3 className="anthem-title mt-2 text-4xl">
                      NOTIFICATIONS
                    </h3>
                  </div>

                  {notifications.length >
                    0 && (
                    <button
                      type="button"
                      onClick={
                        handleClearNotifications
                      }
                      className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/45 transition hover:border-[#971b20]/40 hover:bg-[#971b20]/10 hover:text-white"
                    >
                      <Trash2
                        size={15}
                      />
                    </button>
                  )}
                </div>

                {/* CONTENT */}

                <div className="max-h-[420px] overflow-y-auto">

                  {notifications.length ===
                  0 ? (
                    <div className="p-6">
                      <p className="text-sm leading-relaxed text-white/40">
                        No signals yet.
                        Likes,
                        comments,
                        collabs,
                        messages,
                        and marketplace
                        activity will
                        appear here.
                      </p>
                    </div>
                  ) : (
                    notifications
                      .slice(0, 15)
                      .map(
                        (
                          notification,
                          index
                        ) => (
                          <div
                            key={
                              notification._id ||
                              index
                            }
                            className="border-b border-white/5 p-5 transition hover:bg-white/[0.03]"
                          >
                            <div className="flex items-start gap-3">

                              {!notification.read && (
                                <div className="mt-2 h-2 w-2 rounded-full bg-[#b32026]" />
                              )}

                              <div className="flex-1">
                                <p className="text-[10px] uppercase tracking-[0.3em] text-[#b32026]">
                                  {notification.type ||
                                    "system"}
                                </p>

                                <p className="mt-2 text-sm leading-relaxed text-white/65">
                                  {notification.message}
                                </p>
                              </div>
                            </div>
                          </div>
                        )
                      )
                  )}
                </div>
              </div>
            )}

            {/* DASHBOARD */}

            <Link
              to="/dashboard"
              className="hidden text-xs uppercase tracking-[0.3em] text-white/60 transition hover:text-white sm:block"
            >
              {authUser?.artistName ||
                "Dashboard"}
            </Link>

            {/* LOGOUT */}

            <button
              onClick={
                handleLogout
              }
              className="rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-xs uppercase tracking-[0.25em] text-white/60 transition hover:bg-[#971b20] hover:text-white"
            >
              Logout
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            className="grid h-14 w-14 place-items-center rounded-full border border-[#8f151b]/40 bg-[#120304] text-xs uppercase tracking-[0.25em] text-white shadow-[0_0_45px_rgba(135,20,25,.25)] transition hover:bg-[#971b20]"
          >
            Join
          </Link>
        )}
      </nav>
    </header>
  );
}

export default Navbar;