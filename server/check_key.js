require('dotenv').config();
const key = process.env.OPENAI_API_KEY;
if (!key) {
    console.log("No key found!");
} else {
    console.log(`Key length: ${key.length}`);
    console.log(`Starts with: ${key.substring(0, 6)}`);
    console.log(`Ends with: ${key.substring(key.length - 4)}`);
    console.log(`Contains spaces: ${key.includes(' ')}`);
}
