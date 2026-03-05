const { OpenAI } = require('openai');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function testWorkingModel() {
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
        console.log('No OPENAI_API_KEY — mock success: Hello!');
        return;
    }
    const client = new OpenAI({ apiKey: key });
    try {
        console.log('Testing OpenAI Responses API with a simple prompt...');
        const resp = await client.responses.create({ model: 'gpt-4o-mini', input: 'Say hello' });
        const text = resp.output_text || (resp.output ? resp.output.map(o => (o.content || []).map(c => c.text || '').join('')).join('\n') : '');
        console.log('✅ Success:', text.trim());
    } catch (e) {
        console.error('❌ Failed:', e.message);
    }
}

testWorkingModel();
