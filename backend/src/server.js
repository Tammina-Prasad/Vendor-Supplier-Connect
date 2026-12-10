require("dotenv").config();

const app = require("./app");
const initializeDatabase = require("./config/initializeDatabase");

async function start() {
    if (process.env.INITIALIZE_DATABASE === "1") {
        await initializeDatabase();
    }

    const port = process.env.PORT || 5000;
    app.listen(port, "0.0.0.0", () => console.log(`Server running on ${port}`));
}

start().catch(error => {
    console.error("Could not start the server:", error.message);
    process.exit(1);
});
