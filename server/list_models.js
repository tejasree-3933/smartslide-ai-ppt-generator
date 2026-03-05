require('dotenv').config();

async function listModels() {
    const key = process.env.OPENAI_API_KEY;
    console.log(`Note: this script originally called Google's model list endpoint. Environment key OPENAI_API_KEY present: ${key ? key.substring(0, 8) + '...' : 'NOT SET'}`);

    try {
        const response = await fetch(url);
        const data = await response.json();
        console.log("Status:", response.status);
        console.log("Response Body:", JSON.stringify(data, null, 2));
    } catch (e) {
        console.error("List failed:", e.message);
    }
}

listModels();
