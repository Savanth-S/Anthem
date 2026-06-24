import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { motion } from "framer-motion";

import {
  Send,
  Crown,
  Search,
  Plus,
} from "lucide-react";

import { io } from "socket.io-client";

import PageShell from "../components/layout/PageShell";

import { useAuth } from "../context/AuthContext";

import {
  getConversations,
  getMessages,
  sendMessage,
  searchMessageCreators,
  startConversation,
} from "../services/messageService";

const SOCKET_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

const socket = io(SOCKET_URL);

function MessagesPage() {
  const { user } = useAuth();

  const currentUserId =
    user?.user?._id;

  const [conversations,
    setConversations] =
    useState([]);

  const [selectedConversation,
    setSelectedConversation] =
    useState(null);

  const [messages,
    setMessages] =
    useState([]);

  const [messageInput,
    setMessageInput] =
    useState("");

  const [loading,
    setLoading] =
    useState(true);

  const [searchTerm,
    setSearchTerm] =
    useState("");

  const [creatorResults,
    setCreatorResults] =
    useState([]);

  /*
    LOAD CONVERSATIONS
  */

  const loadConversations =
    async () => {
      try {
        const data =
          await getConversations();

        setConversations(data);

        if (
          data.length > 0 &&
          !selectedConversation
        ) {
          setSelectedConversation(
            data[0]
          );
        }
      } catch {
        alert(
          "Failed to load conversations"
        );
      } finally {
        setLoading(false);
      }
    };

  /*
    LOAD MESSAGES
  */

  const loadMessages =
    async (conversationId) => {
      try {
        const data =
          await getMessages(
            conversationId
          );

        setMessages(data);
      } catch {
        alert(
          "Failed to load messages"
        );
      }
    };

  /*
    SEARCH CREATORS
  */

  const handleSearch =
    async (value) => {
      setSearchTerm(value);

      if (!value.trim()) {
        setCreatorResults([]);
        return;
      }

      try {
        const results =
          await searchMessageCreators(
            value
          );

        setCreatorResults(results);
      } catch {
        console.log(
          "Search failed"
        );
      }
    };

  /*
    START CONVERSATION
  */

  const handleStartConversation =
    async (creator) => {
      try {
        const conversation =
          await startConversation(
            creator._id
          );

        setSelectedConversation(
          conversation
        );

        setSearchTerm("");

        setCreatorResults([]);

        loadConversations();
      } catch {
        alert(
          "Failed to start conversation"
        );
      }
    };

  useEffect(() => {
    loadConversations();
  }, []);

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
      "new_message",
      (message) => {
        if (
          message.conversation ===
          selectedConversation?._id
        ) {
          setMessages((prev) => [
            ...prev,
            message,
          ]);
        }

        loadConversations();
      }
    );

    socket.on(
      "conversation_updated",
      () => {
        loadConversations();
      }
    );

    return () => {
      socket.off("new_message");

      socket.off(
        "conversation_updated"
      );
    };
  }, [
    currentUserId,
    selectedConversation,
  ]);

  /*
    LOAD ACTIVE CHAT
  */

  useEffect(() => {
    if (
      selectedConversation?._id
    ) {
      loadMessages(
        selectedConversation._id
      );

      socket.emit(
        "join_conversation",
        selectedConversation._id
      );
    }
  }, [selectedConversation]);

  /*
    OTHER USER
  */

  const otherUser = useMemo(() => {
    if (!selectedConversation)
      return null;

    return (
      selectedConversation.members.find(
        (member) =>
          member._id !==
          currentUserId
      ) || null
    );
  }, [
    selectedConversation,
    currentUserId,
  ]);

  /*
    SEND MESSAGE
  */

  const handleSendMessage =
    async () => {
      if (
        !messageInput.trim() ||
        !otherUser
      )
        return;

      try {
        const response =
          await sendMessage({
            receiverId:
              otherUser._id,

            text: messageInput,
          });

        setMessages((prev) => [
          ...prev,
          response.message,
        ]);

        setMessageInput("");

        loadConversations();
      } catch {
        alert(
          "Failed to send message"
        );
      }
    };

  return (
    <PageShell>
      <div className="h-[calc(100vh-120px)] overflow-hidden">

        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="
            grid
            h-full
            overflow-hidden
            rounded-[2rem]
            border
            border-white/10
            bg-black/40
            backdrop-blur-2xl
            lg:grid-cols-[380px_1fr]
          "
        >

          {/* SIDEBAR */}

          <aside className="border-r border-white/10 bg-black/30">

            {/* HEADER */}

            <div className="p-7">
              <p className="text-xs uppercase tracking-[0.7em] text-[#a8171f]">
                Private Society
              </p>

              <h1 className="anthem-title mt-4 text-6xl leading-[0.85]">
                MESSAGES
              </h1>

              {/* SEARCH */}

              <div className="relative mt-8">
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4">
                  <Search
                    size={18}
                    className="text-[#8f171b]"
                  />

                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) =>
                      handleSearch(
                        e.target.value
                      )
                    }
                    placeholder="Search creators..."
                    className="w-full bg-transparent text-white outline-none placeholder:text-white/25"
                  />
                </div>

                {/* SEARCH RESULTS */}

                {creatorResults.length >
                  0 && (
                  <div className="absolute left-0 right-0 top-[72px] z-20 overflow-hidden rounded-2xl border border-white/10 bg-[#050505] shadow-[0_20px_60px_rgba(0,0,0,.65)]">

                    {creatorResults.map(
                      (creator) => (
                        <button
                          key={
                            creator._id
                          }
                          onClick={() =>
                            handleStartConversation(
                              creator
                            )
                          }
                          className="flex w-full items-center justify-between border-b border-white/5 p-4 text-left transition hover:bg-white/[0.03]"
                        >
                          <div className="flex items-center gap-4">

                            <div className="h-12 w-12 overflow-hidden rounded-full border border-white/10">
                              {creator.profileImage ? (
                                <img
                                  src={
                                    creator.profileImage
                                  }
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="grid h-full place-items-center bg-[#111]">
                                  <Crown
                                    size={
                                      18
                                    }
                                    className="text-[#8f171b]"
                                  />
                                </div>
                              )}
                            </div>

                            <div>
                              <h3 className="anthem-title text-2xl">
                                {
                                  creator.artistName
                                }
                              </h3>

                              <p className="mt-1 text-xs uppercase tracking-[0.25em] text-white/30">
                                @
                                {
                                  creator.username
                                }
                              </p>
                            </div>
                          </div>

                          <Plus
                            size={18}
                            className="text-[#8f171b]"
                          />
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* CONVERSATIONS */}

            <div className="flex flex-col gap-3 px-4 pb-4">

              {loading ? (
                <div className="p-5 text-white/40">
                  Loading...
                </div>
              ) : conversations.length ===
                0 ? (
                <div className="p-5 text-white/40">
                  No conversations yet.
                </div>
              ) : (
                conversations.map(
                  (conversation) => {
                    const member =
                      conversation.members.find(
                        (
                          item
                        ) =>
                          item._id !==
                          currentUserId
                      );

                    return (
                      <button
                        key={
                          conversation._id
                        }
                        onClick={() =>
                          setSelectedConversation(
                            conversation
                          )
                        }
                        className={`
                          rounded-2xl
                          border
                          p-5
                          text-left
                          transition
                          ${
                            selectedConversation?._id ===
                            conversation._id
                              ? "border-[#8f171b] bg-[#8f171b]/10"
                              : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04]"
                          }
                        `}
                      >

                        <div className="flex items-center gap-4">

                          <div className="h-14 w-14 overflow-hidden rounded-full border border-white/10">
                            {member?.profileImage ? (
                              <img
                                src={
                                  member.profileImage
                                }
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="grid h-full place-items-center bg-[#111]">
                                <Crown
                                  size={
                                    20
                                  }
                                  className="text-[#8f171b]"
                                />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h2 className="anthem-title truncate text-2xl">
                              {
                                member?.artistName
                              }
                            </h2>

                            <p className="mt-1 truncate text-sm text-white/35">
                              {
                                conversation
                                  ?.lastMessage
                                  ?.text
                              }
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  }
                )
              )}
            </div>
          </aside>

          {/* CHAT */}

          <section className="flex h-full flex-col">

            {selectedConversation &&
            otherUser ? (
              <>
                {/* HEADER */}

                <div className="border-b border-white/10 px-8 py-6">
                  <p className="text-xs uppercase tracking-[0.4em] text-[#a8171f]">
                    Connected Artist
                  </p>

                  <h2 className="anthem-title mt-2 text-5xl">
                    {
                      otherUser.artistName
                    }
                  </h2>

                  <p className="mt-3 max-w-xl text-sm text-white/40">
                    {
                      otherUser.bio ||
                      "Private creator channel inside Anthem."
                    }
                  </p>
                </div>

                {/* MESSAGES */}

                <div className="flex-1 overflow-y-auto p-8">
                  <div className="space-y-5">

                    {messages.map(
                      (message) => {
                        const isMine =
                          message.sender
                            ?._id ===
                          currentUserId;

                        return (
                          <div
                            key={
                              message._id
                            }
                            className={`flex ${
                              isMine
                                ? "justify-end"
                                : "justify-start"
                            }`}
                          >
                            <div
                              className={`
                                max-w-[70%]
                                rounded-[2rem]
                                px-6
                                py-4
                                text-sm
                                leading-relaxed
                                backdrop-blur-xl
                                ${
                                  isMine
                                    ? "border border-[#8f171b]/30 bg-[#8f171b]/20 text-white"
                                    : "border border-white/10 bg-white/[0.03] text-white/70"
                                }
                              `}
                            >
                              {
                                message.text
                              }
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* INPUT */}

                <div className="border-t border-white/10 p-6">
                  <div className="flex gap-4">

                    <input
                      type="text"
                      placeholder="Transmit your thoughts..."
                      value={
                        messageInput
                      }
                      onChange={(e) =>
                        setMessageInput(
                          e.target.value
                        )
                      }
                      onKeyDown={(e) => {
                        if (
                          e.key ===
                          "Enter"
                        ) {
                          handleSendMessage();
                        }
                      }}
                      className="flex-1 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-5 text-white outline-none transition placeholder:text-white/25 focus:border-[#8f171b]"
                    />

                    <button
                      onClick={
                        handleSendMessage
                      }
                      className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#8f171b]/30 bg-[#8f171b]/10 text-[#d53a43] transition hover:bg-[#8f171b]/20"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="grid flex-1 place-items-center">

                <div className="text-center">

                  <p className="text-xs uppercase tracking-[0.6em] text-[#8f171b]">
                    Anthem Society
                  </p>

                  <h2 className="anthem-title mt-4 text-7xl">
                    CONNECT
                  </h2>

                  <p className="mt-5 max-w-lg text-white/40">
                    Search creators on the left
                    and begin private realtime
                    communication inside the
                    Anthem society.
                  </p>
                </div>
              </div>
            )}
          </section>
        </motion.div>
      </div>
    </PageShell>
  );
}

export default MessagesPage;