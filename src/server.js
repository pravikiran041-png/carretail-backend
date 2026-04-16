const app = require('./app');
const prisma = require('./config/db');

const PORT = process.env.PORT || 5001;

// NOTE: If tables do not exist in your Supabase database, you must create them
// manually using the Supabase SQL Editor. Run the SQL from your Prisma schema
// (prisma/schema.prisma) to create the required tables: users, dealers, cars,
// favorites, bookings. Do NOT use `prisma migrate` or `prisma db push` as they
// will hang on Render's free plan with Supabase pooler connections.

async function startServer() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
      console.log(`📦 Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
}

startServer();
