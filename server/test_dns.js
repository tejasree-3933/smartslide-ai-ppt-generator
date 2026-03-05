const dns = require('dns');

console.log('Starting DNS query...');
dns.resolveSrv('_mongodb._tcp.cluster0.fxb1nx3.mongodb.net', (err, addresses) => {
    if (err) {
        console.error('DNS SRV Error:', err.message);
    } else {
        console.log('Addresses:', addresses);
    }
});
