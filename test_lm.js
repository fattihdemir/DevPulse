const http = require('http');

const data = JSON.stringify({
    messages: [{ role: "user", content: "hello" }],
    temperature: 0.7,
    stream: false
});

const req = http.request({
    hostname: '127.0.0.1',
    port: 1234,
    path: '/v1/chat/completions',
    method: 'POST',
    headers: { 
        'Content-Type': 'application/json', 
        'Content-Length': Buffer.byteLength(data),
        'Authorization': 'Bearer lm-studio' 
    }
}, (res) => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
        console.log("RESPONSE_STATUS:", res.statusCode);
        console.log("RESPONSE_BODY:", body);
    });
});

req.on('error', (e) => {
    console.log("CONNECTION_ERROR:", e.message);
});

req.write(data);
req.end();
