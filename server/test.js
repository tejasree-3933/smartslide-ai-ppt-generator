const { MongoClient } = require("mongodb");

const uri = "mongodb://127.0.0.1:27017/smartslide";

async function run() {
    const client = new MongoClient(uri);

    try {
        console.log("Connecting to local MongoDB...");
        await client.connect();
        console.log("✅ Local MongoDB connected successfully!");
    } catch (err) {
        console.error("❌ Connection error:", err);
    } finally {
        await client.close();
    }
}

run();