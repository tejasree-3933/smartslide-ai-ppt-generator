require('dotenv').config();

async function listNames() {
    const key = process.env.OPENAI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.models) {
            console.log("Found models:");
            data.models.forEach(m => console.log(`- ${m.name}`));
        } else {
            console.log("No models found. Error:", data);
        }
    } catch (e) {
        console.error("Failed:", e.message);
    }
}

listNames();
