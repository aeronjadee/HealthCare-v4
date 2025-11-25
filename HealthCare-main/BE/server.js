/**
* Server Entry Point
* ------------------
* This file starts the Express server, initializes the database connection,
* synchronizes models (in development), and handles graceful shutdown.
*
* Key Responsibilities:
* - Authenticate connection to the database
* - Synchronize database models (development only)
* - Start Express server on specified PORT
* - Handle SIGTERM and SIGINT for clean shutdown
*/

const app = require("./src/app"); // Import the Express app
const db = require("./src/models"); // Import Sequelize models and database instance

// Set server port (from .env or default to 3000)
const PORT = process.env.PORT || 5000;

/**
* Starts the Express server and connects to the database.
*/
const startServer = async () => {
 try {
   // ✅ Test database connection
   await db.sequelize.authenticate();
   console.log("✅ Database connection established successfully.");

   // ✅ Sync database models in development only
   // "sync()" automatically creates/updates tables based on models
   // ⚠️ WARNING: In production, always use migrations instead!
   if (process.env.NODE_ENV === "development") {
     await db.sequelize.sync({ alter: false }); // { alter: false } means no schema modifications
     console.log("✅ Database models synchronized.");
   }

   // ✅ Start Express server
   app.listen(PORT, () => {
     console.log(`🚀 Server is running on port ${PORT}`);
     console.log(`🔗 API Health Check: http://localhost:${PORT}/api/health`);
     console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
   });
 } catch (error) {
   // ❌ Handle startup errors (e.g., DB connection failed)
   console.error("\n❌ Unable to start server:");
   console.error(`   Error: ${error.message}`);
   
   // Provide helpful diagnostics
   if (error.message.includes("Connection terminated") || error.message.includes("ECONNREFUSED")) {
     console.error("\n💡 Troubleshooting tips:");
     console.error("   1. Check if PostgreSQL is running:");
     console.error("      Windows: Open Services and check if 'postgresql-x64-XX' is running");
     console.error("      Or run: pg_ctl status");
     console.error("   2. Verify your .env file has correct database credentials:");
     console.error("      - DB_HOST (default: localhost)");
     console.error("      - DB_PORT (default: 5432)");
     console.error("      - DB_NAME");
     console.error("      - DB_USER");
     console.error("      - DB_PASS");
     console.error("   3. Test connection manually:");
     console.error("      psql -h localhost -U your_username -d your_database");
     console.error("   4. Check PostgreSQL is listening on the correct port");
   }
   
   console.error("\n   Full error:", error);
   process.exit(1); // Exit process with failure code
 }
};

/**
* Graceful Shutdown Handlers
* --------------------------
* Ensures database connections are closed properly when the server
* receives termination signals (e.g., Ctrl+C or Kubernetes shutdown).
*/
process.on("SIGTERM", async () => {
 console.log("🛑 SIGTERM received, shutting down gracefully...");
 await db.sequelize.close(); // Close DB connection
 process.exit(0); // Exit cleanly
});

process.on("SIGINT", async () => {
 console.log("🛑 SIGINT received (Ctrl+C), shutting down gracefully...");
 await db.sequelize.close(); // Close DB connection
 process.exit(0); // Exit cleanly
});

// ✅ Initialize server
startServer();