const app = require("./app");
const { connectDatabase } = require("./config/database");

const PORT = process.env.PORT || 5000;

// ----------------------------------------------------
// Server bootstrap
// Starts the app and initializes MongoDB connection.
// ----------------------------------------------------
connectDatabase();

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
