require('dotenv').config();

async function testREST() {
    const key = process.env.OPENAI_API_KEY;
    console.log(`Note: this test_rest was originally targeting Google's Generative Language API. OPENAI_API_KEY will be shown here for inspection. StartsWith: ${key ? key.substring(0, 8) : 'NOT SET'}`);

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: "Hello" }] }] })
        });

        const data = await response.json();
        console.log("Status:", response.status);
        console.log("Body:", JSON.stringify(data, null, 2));
    } catch (e) {
        console.error("Fetch failed:", e.message);
    }
}

testREST();
