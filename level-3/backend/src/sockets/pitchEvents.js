export function handlePitchEvents(socket, io) {
  socket.on('pitch:subscribe', (pitchId) => {
    socket.join(`pitch:${pitchId}`);
  });

  socket.on('pitch:unsubscribe', (pitchId) => {
    socket.leave(`pitch:${pitchId}`);
  });
}
