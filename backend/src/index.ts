import App from './app';

// Create app instance
const app = new App();

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🔄 Received SIGINT. Starting graceful shutdown...');
  await app.shutdown();
});

process.on('SIGTERM', async () => {
  console.log('\n🔄 Received SIGTERM. Starting graceful shutdown...');
  await app.shutdown();
});

process.on('uncaughtException', async (error) => {
  console.error('❌ Uncaught Exception:', error);
  await app.shutdown();
});

process.on('unhandledRejection', async (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  await app.shutdown();
});

// Start the application
app.start().catch((error) => {
  console.error('❌ Failed to start application:', error);
  process.exit(1);
});
