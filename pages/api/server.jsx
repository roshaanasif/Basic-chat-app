import { Server } from "socket.io";

export default function handler(_req, res) {
  if (!res.socket.server.io) {
    console.log("Starting Socket.IO server...");

    const io = new Server(res.socket.server); //server create krna 

    res.socket.server.io = io;

    // io.on("connection", (socket) => {//naye connection kai liye
    //   console.log("User connected");
      
    //   socket.on("chat-message", (msg) => { //client se kuvh receive krne kai liye 
    //     io.emit("chat-message", msg);  // sb connected clients to broadcast krne kai liye
    //   });

     io.on("connection", (socket) => {
      console.log("User connected:", socket.id);

      // Handle joining a private chat room
      socket.on("join-chat", (data) => {
        const { roomId, user, otherUser } = data;
        socket.join(roomId);
        console.log(`${user} joined chat room: ${roomId}`);
      });

      // Handle private chat messages
      socket.on("chat-message", (data) => {
        const { roomId, message } = data;
        // Broadcast message to specific room only
        io.to(roomId).emit("chat-message", message);
        console.log(`Message in ${roomId}:`, message.text);
      });



      

      socket.on("disconnect", () => {
        // console.log("User disconnected");
        console.log("User disconnected:", socket.id);

      });
    });
  }

  res.end();
}

