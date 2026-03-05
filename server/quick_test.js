const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { OpenAI } = require('openai');

// quick_test will try to load the current key from MongoDB if a connection URI is provided;
// otherwise it falls back to the environment variable.

async function loadKey() {
    const envKey = process.env.OPENAI_API_KEY;
    if (process.env.MONGODB_URI) {
        try {
            const mongoose = require('mongoose');
            await mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
            const ApiKeySchema = new mongoose.Schema({ key: String, created: Date });
            const ApiKey = mongoose.model('ApiKey', ApiKeySchema);
            const rec = await ApiKey.findOne().sort({ created: -1 }).lean();
            if (rec && rec.key) {
                console.log('Using key from MongoDB.');
                return rec.key;
            }
        } catch (err) {
            console.warn('MongoDB read failed, falling back to env', err.message);
        }
    }
    return envKey;
}

(async () => {
    const key = await loadKey();
    console.log(`API Key: ${key ? key.substring(0, 8) + '...' + key.substring(key.length - 4) : 'NOT SET'}`);

    if (!key) {
        console.log("No OPENAI_API_KEY set — using local mock response:\n", "hello");
        return;
    }

    try {
        const client = new OpenAI({ apiKey: key });
        console.log("Testing OpenAI Responses API with simple prompt...");
        const resp = await client.responses.create({ model: 'gpt-4o-mini', input: 'Reply with just the word: hello' });
        const text = resp.output_text || (resp.output ? resp.output.map(o => (o.content || []).map(c => c.text || '').join('')).join('\n') : '');
        console.log("✅ SUCCESS:", text.trim());
    } catch (e) {
        console.log("❌ FAILED");
        console.log("  Error message:", e.message);
    }
})();
