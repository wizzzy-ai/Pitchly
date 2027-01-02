export function handleMatchEvents(socket, io) {
  socket.on('match:subscribe', (matchId) => {
    socket.join(`match:${matchId}`);
  });

  socket.on('match:unsubscribe', (matchId) => {
    socket.leave(`match:${matchId}`);
  });
}
