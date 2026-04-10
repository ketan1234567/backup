import { io } from "socket.io-client";

const socket = io("http://192.168.16.253:3232/", {
  autoConnect: true,
});

export default socket;