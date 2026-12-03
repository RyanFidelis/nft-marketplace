import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { nfts } from '../src/lib/data';

const httpServer = createServer();

const io = new Server(httpServer, {
  cors: {
    origin: '*'
  }
});

let version = 1;

io.on('connection', socket => {
  socket.emit('mock.status', {
    connected: true,
    version
  });
});

const publish = () => {
  const nft = nfts[Math.floor(Math.random() * nfts.length)];

  version++;

  io.emit('nft.updated', {
    id: nft.id,
    price: nft.price,
    available: nft.available,
    version,
    resource: 'nft'
  });
};

if (process.env.MOCK_SOCKET_EVENTS === 'true') {
  setInterval(publish, 20000);
}

httpServer.listen(4174, () => {
  console.log('Mock Socket.IO ativo em :4174');
});