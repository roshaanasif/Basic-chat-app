"use client"

import Link from "next/link";
import { useEffect, useState } from "react"
import { useUser } from "../context/UserContext";

const allUsers = [
  { name: "ali", id: 1, messages: [] },
  { name: "hammad", id: 2, messages: [] },
  { name: "hamza", id: 3, messages: [] },
  { name: "sara", id: 4, messages: [] },
  { name: "fatima", id: 5, messages: [] },
];

export default function GettingUsers() {
  const { currentUser, logoutUser } = useUser();
  const [filteredUsers, setFilteredUsers] = useState([]);

  useEffect(() => {
    // Filter out current user from the list
    if (currentUser) {
      const filtered = allUsers.filter(user => user.name !== currentUser);
      setFilteredUsers(filtered);
    }
  }, [currentUser]);

  const handleLogout = () => {
    logoutUser();
  };

  return (
    <div className="h-screen bg-gray-100 flex items-center justify-center">
      <div className="w-96 h-150 bg-white shadow-xl rounded-xl flex flex-col">
        
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-4 border-b-2">
          <div>
            <h1 className="text-xl font-semibold">Messages</h1>
            <p className="text-sm text-gray-600">Logged in as: <span className="font-medium text-blue-600">{currentUser}</span></p>
          </div>
          <div className="flex gap-2">
            {/* <Link href="/createRooms">
              <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition">
                Create Room
              </button>
            </Link> */}
            <button 
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto">
          {filteredUsers && filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <Link key={user.id} href={`/privateChats/${user.name}`}>
                <div className="flex items-center justify-between px-5 py-4 shadow-sm cursor-pointer hover:bg-blue-50 transition border-b">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500 text-white flex items-center justify-center rounded-full font-semibold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-xs text-gray-500">Tap to chat</p>
                    </div>
                  </div>
                  <div className="text-gray-400">→</div>
                </div>
              </Link>
            ))
          ) : (
            <div className="flex items-center justify-center px-5 py-4 text-gray-600">
              <p>No users available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
