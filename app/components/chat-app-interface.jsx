"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import Link from "next/link";
import { useUser } from "../context/UserContext";

let socket;

// Format message date & time
const formatMessageTime = (timestamp) => {
  const messageDate = new Date(timestamp);

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isToday =
    messageDate.getDate() === today.getDate() &&
    messageDate.getMonth() === today.getMonth() &&
    messageDate.getFullYear() === today.getFullYear();

  const isYesterday =
    messageDate.getDate() === yesterday.getDate() &&
    messageDate.getMonth() === yesterday.getMonth() &&
    messageDate.getFullYear() === yesterday.getFullYear();

  const timeString = messageDate.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  if (isToday) {
    return `Today at ${timeString}`;
  }

  if (isYesterday) {
    return `Yesterday at ${timeString}`;
  }

  return `${messageDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })} at ${timeString}`;
};

export default function ChatAppInterface({ Name }) {
  const { currentUser } = useUser();

  const [message, setMessage] = useState("");
  const [allMessages, setAllMessages] = useState([]);
  const [messagesLoaded, setMessagesLoaded] = useState(false);

  // Unique chat key
  const chatKey = `chat_${[currentUser, Name].sort().join("_")}`;

  // Load messages from localStorage
  useEffect(() => {
    const savedMessages = localStorage.getItem(chatKey);

    if (savedMessages) {
      setAllMessages(JSON.parse(savedMessages));
    }

    setMessagesLoaded(true);
  }, [chatKey]);

  // Save messages to localStorage
  useEffect(() => {
    if (!messagesLoaded) return;

    localStorage.setItem(chatKey, JSON.stringify(allMessages));
  }, [allMessages, chatKey, messagesLoaded]);

  // Initialize socket
  useEffect(() => {
    const initSocket = async () => {
      await fetch("/api/server");

      socket = io();

      const roomId = [currentUser, Name].sort().join("_");

      socket.emit("join-chat", {
        roomId,
        user: currentUser,
        otherUser: Name,
      });

      socket.on("chat-message", (msg) => {
        setAllMessages((prev) => {
          const exists = prev.find((m) => m.id === msg.id);

          if (exists) return prev;

          return [...prev, msg];
        });
      });
    };

    initSocket();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [currentUser, Name]);

  // Send message
  const handleSendMessage = () => {
    if (!message.trim()) return;

    const newMessage = {
      id: `${Date.now()}_${Math.random()}`,
      text: message,
      sender: currentUser,
      timestamp: Date.now(),
    };

    const roomId = [currentUser, Name].sort().join("_");

    socket.emit("chat-message", {
      roomId,
      message: newMessage,
    });

    setAllMessages((prev) => [...prev, newMessage]);

    setMessage("");
  };

  // Enter key send
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="h-screen bg-gray-100 flex items-center justify-center">
      <div className="w-full max-w-md h-screen md:h-[700px] bg-white shadow-xl rounded-xl flex flex-col">
        
        {/* Header */}
        <div className="px-4 py-4 shadow-sm flex items-center gap-3 border-b">
          <Link href="/usersToShow">
            <button className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition">
              ← Back
            </button>
          </Link>

          <div className="w-10 h-10 bg-green-500 text-white flex items-center justify-center rounded-full font-semibold">
            {Name.charAt(0).toUpperCase()}
          </div>

          <div className="flex-1">
            <h1 className="font-semibold text-lg">{Name}</h1>

            <p className="text-xs text-gray-500">
              You: {currentUser}
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {allMessages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            allMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.sender === currentUser
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.sender === currentUser
                      ? "bg-blue-500 text-white rounded-br-none"
                      : "bg-gray-200 text-gray-900 rounded-bl-none"
                  }`}
                >
                  {msg.sender !== currentUser && (
                    <p className="text-xs font-semibold mb-1 opacity-75">
                      {msg.sender}
                    </p>
                  )}

                  <p className="break-words">{msg.text}</p>

                  <div
                    className={`text-xs mt-1 ${
                      msg.sender === currentUser
                        ? "text-blue-100"
                        : "text-gray-500"
                    }`}
                  >
                    {formatMessageTime(msg.timestamp)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <div className="border-t p-4 flex gap-2 bg-gray-50">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          <button
            onClick={handleSendMessage}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition font-semibold"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}