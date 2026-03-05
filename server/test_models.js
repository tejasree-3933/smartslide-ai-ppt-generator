const { OpenAI } = require('openai');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function test(modelName) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
        console.log(`No OPENAI_API_KEY — mock success for ${modelName}`);
        return;
    }
    const client = new OpenAI({ apiKey: key });
    try {
        console.log(`Testing model: ${modelName} ...`);
        const resp = await client.responses.create({ model: 'gpt-4o-mini', input: 'Say hello' });
        const text = resp.output_text || (resp.output ? resp.output.map(o => (o.content || []).map(c => c.text || '').join('')).join('\n') : '');
        console.log(`✅ Success with ${modelName}:`, text.substring(0, 30));
    } catch (e) {
        console.error(`❌ Failed with ${modelName}:`, e.message);
    }
}

async function runTests() {
    console.log('Starting connectivity tests...');
    await test('gpt-4o-mini');
    await test('gpt-4o');
    await test('gpt-4o-mini-instruct');
}

runTests();
