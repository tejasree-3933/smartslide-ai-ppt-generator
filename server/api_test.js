const https = require('https');
const fs = require('fs');

const key = 'AIzaSyCWPbzXl5ZsBUxakque2TEHrO8COTJsMcg';
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`;

const data = JSON.stringify({ contents: [{ parts: [{ text: "Say hi" }] }] });

const options = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    timeout: 10000
};

const req = https.request(url, options, (res) => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
        const result = `STATUS: ${res.statusCode}\nBODY: ${body.substring(0, 500)}`;
        fs.writeFileSync('api_result.txt', result, 'utf8');
        console.log(result);
        process.exit(0);
    });
});

req.on('error', (e) => {
    const result = `NETWORK ERROR: ${e.message}`;
    fs.writeFileSync('api_result.txt', result, 'utf8');
    console.log(result);
    process.exit(1);
});

req.on('timeout', () => {
    const result = 'TIMEOUT: Request took too long';
    fs.writeFileSync('api_result.txt', result, 'utf8');
    console.log(result);
    req.destroy();
    process.exit(1);
});

req.write(data);
req.end();
