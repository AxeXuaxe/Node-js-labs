const http = require('http');
const url = require('url');
const fs = require('fs');
const data = require('./DB');
const readline = require('readline');

let sdTimeout;
let scInterval;
let statsInterval;
const stats = { start: null, finish: null, request: 0, commit: 0 };
let tempStats = { request: 0, commit: 0 };

var db = new data.DB();


const c = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});


db.on('GET', (req, res) => {
    res.end(JSON.stringify(db.select()));
    tempStats.request++;

});
db.on('POST', (req, res) => {
    tempStats.request++;

    req.on('data', data => {
        let par = JSON.parse(data);
        db.insert(par);
        db.commit();
        res.end(JSON.stringify(par));
    })
});

db.on('PUT', (req, res) => {
    let body = '';
    tempStats.request++;


    req.on('data', chunk => {
        body += chunk;
    });
    req.on('end', () => {
        const par = JSON.parse(body);
        db.update(par);
        db.commit();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(par));
    });
});

db.on('DELETE', (req, res) => {
    tempStats.request++;

    const queryParams = new URLSearchParams(url.parse(req.url).query);
    const param = parseInt(queryParams.get('id'));
    const deletedItem = db.delete(param);
    db.commit();
    if (deletedItem) {
        res.writeHead(200);
        res.end(JSON.stringify(deletedItem)); 
    }
});

db.on('COMMIT', () => {
    console.log('Сохранено');
    tempStats.commit++;

});



const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (url.parse(req.url).pathname === '/') {
        let html = fs.readFileSync('./lab4-1.html', 'utf8');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
    }
    else if (url.parse(req.url).pathname === '/api/db') {
        db.emit(req.method, req, res);
    }
    else if (url.parse(req.url).pathname === '/api/ss') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(stats));
    }
});

server.listen(5001);

c.on('line', (line) =>{
    sdaArray = line.split(' ');
    if (sdaArray[0] === 'sd'){
        if (sdaArray.length === 1) {
            if (sdTimeout) {
                clearTimeout(sdTimeout);
                res.setHeader('Connection', 'close');
                sdTimeout = null;
                console.log("Shutdown отменён");
            }
        }
        else{
            clearTimeout(sdTimeout);
            sdTimeout = setTimeout(() => {
                process.exit(0);
            }, parseInt(sdaArray[1]));
            sdTimeout.unref();
        }
    }
    if (sdaArray[0] === 'sc'){
        if (sdaArray.length === 1){
            if (scInterval){
                clearInterval(scInterval)
                scInterval = null;
                console.log("Commit отменён");
            }
        }
        else{
            scInterval = setInterval(() => {
                db.commit()
            }, parseInt(sdaArray[1]))
            scInterval.unref();
        }
    }
    if (sdaArray[0] === 'ss'){
        if (sdaArray.length === 1){
            if (statsInterval){
                clearInterval(statsInterval);
                stats.finish = new Date().toLocaleString();
            }
        }
        else {
            stats.start = new Date().toLocaleString();
            stats.finish = null;
            stats.request = 0;
            stats.commit = 0;
            tempStats = { request: 0, commit: 0 };
            statsInterval = setInterval(() => {
                stats.request += tempStats.request;
                stats.commit += tempStats.commit;
                tempStats.request = 0;
                tempStats.commit = 0;
                stats.finish = null;
                console.log(`Statistics: request - ${stats.request}, commit - ${stats.commit}`);
            }, parseInt(sdaArray[1]));
            statsInterval.unref(); 
        }
    }
});

// http://localhost:5001/