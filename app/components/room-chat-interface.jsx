
"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { io } from "socket.io-client";
import { useRouter } from "next/navigation";

let socket;

// Helper function to format timestamp with date
const formatMessageTime = (timestamp) => {
  const messageDate = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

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
  } else if (isYesterday) {
    return `Yesterday at ${timeString}`;
  } else {
    const dateString = messageDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    return `${dateString} at ${timeString}`;
  }
};

export default function RoomChatInterface({ Name }) {
  const [allMessages, setAllMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [roomExists, setRoomExists] = useState(true);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Load messages from localStorage on component mount
  useEffect(() => {
    const rooms = JSON.parse(localStorage.getItem("rooms")) || [];
    const room = rooms.find((r) => r?.roomName === Name);
    
    if (room) {
      setAllMessages(room.messages || []);
      setRoomExists(true);
    } else {
      setAllMessages([]);
      setRoomExists(false);
    }
    setLoading(false);
  }, [Name]);

  // Initialize Socket.IO
  useEffect(() => {
    const initSocket = async () => {
      await fetch("/api/roomServer");
      socket = io();

      socket.emit("join-room", Name);

      socket.on("chat-message", (data) => {
        setAllMessages((prev) => {
          const messageExists = prev.find(
            (m) => m.timestamp === data.message.timestamp && m.text === data.message.text
          );
          if (!messageExists) {
            return [...prev, data.message];
          }
          return prev;
        });
      });
    };

    initSocket();

    return () => {
      if (socket) socket.disconnect();
    };
  }, [Name]);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    const rooms = JSON.parse(localStorage.getItem("rooms")) || [];
    const roomIndex = rooms.findIndex((r) => r?.roomName === Name);

    if (roomIndex !== -1) {
      rooms[roomIndex].messages = allMessages;
      localStorage.setItem("rooms", JSON.stringify(rooms));
    }
  }, [allMessages, Name]);

  // Save messages when component unmounts (user leaves chat)
  useEffect(() => {
    return () => {
      const rooms = JSON.parse(localStorage.getItem("rooms")) || [];
      const roomIndex = rooms.findIndex((r) => r?.roomName === Name);

      if (roomIndex !== -1) {
        rooms[roomIndex].messages = allMessages;
        localStorage.setItem("rooms", JSON.stringify(rooms));
      }
    };
  }, [Name, allMessages]);

  const handleSendMessage = useCallback(() => {
    if (!message.trim() || !roomExists) return;

    const newMessage = {
      text: message,
      timestamp: new Date().toISOString(),
      id: `${Date.now()}_${Math.random()}`,
    };

    socket.emit("chat-message", {
      roomName: Name,
      message: newMessage,
    });

    setAllMessages((prev) => [...prev, newMessage]);
    setMessage("");
  }, [message, Name, roomExists]);

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleBack = () => {
    // Save messages to localStorage before leaving
    const rooms = JSON.parse(localStorage.getItem("rooms")) || [];
    const roomIndex = rooms.findIndex((r) => r?.roomName === Name);

    if (roomIndex !== -1) {
      rooms[roomIndex].messages = allMessages;
      localStorage.setItem("rooms", JSON.stringify(rooms));
    }
  };

  const handleReturnToRooms = () => {
    handleBack();
    router.push("/createRooms");
  };

  if (loading) {
    return (
      <div className="h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">Loading chat...</div>
      </div>
    );
  }

  if (!roomExists) {
    return (
      <div className="h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white shadow-xl rounded-xl p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Room Not Found</h1>
          <p className="text-gray-600 mb-6">The room "{Name}" does not exist or has been deleted.</p>
          <Link href="/createRooms">
            <button className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition">
              Back to Rooms
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-100 flex items-center justify-center">
      <div className="w-full max-w-md h-screen md:h-150 bg-white shadow-xl rounded-xl md:rounded-xl flex flex-col">
        
        {/* Header */}
        <div className="px-4 py-4 shadow-sm flex items-center gap-3 border-b">
          <Link href="/createRooms">
            <button
              onClick={handleBack}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
            >
              ← Back
            </button>
          </Link>

          <div className="w-10 h-10 bg-purple-500 text-white flex items-center justify-center rounded-full font-semibold">
            {Name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="font-semibold text-lg">{Name}</h1>
            <p className="text-xs text-gray-500">Group Chat</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {allMessages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              <p>No messages yet. Be the first to chat!</p>
            </div>
          ) : (
            allMessages.map((msg) => (
              <div
                key={msg.id}
                className="flex justify-start"
              >
                <div className="max-w-xs bg-gray-200 px-4 py-2 rounded-lg">
                  <p className="wrap-break-word text-gray-900">{msg.text}</p>
                  <div className="text-xs text-gray-500 mt-1">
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
            onKeyPress={handleKeyPress}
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