import app from './app.js';
import env from './config/env.js';

const server = app.listen(env.port, () => {
  console.log(`Server running in ${env.nodeEnv} mode on port ${env.port}`);
});

server.on('error', (error) => {
  console.error('Server startup error:', error.message);
  process.exit(1);
});

export default server;
