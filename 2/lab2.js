var http = require('http');
var fs = require('fs');
var path = require('path');


http.createServer(function (request, response) {
    if (request.url === '/'){
        let html = fs.readFileSync('./index.html');
        response.writeHead(200, {'content-type': 'text/html; charset=utf-8'});
        response.end(html)
    }
    else if (request.url === '/jpg'){
        const fname = './123.jpg';
        fs.stat(fname, (err, stat)=>{
            if(err){console.log('error: ', err)}
            else{
                jpg = fs.readFile(fname, (err, data)=>{
                    response.contentType = 'image/jpeg';
                    response.contentLength = stat.size;
                    response.end(data, 'binary');
                })
            }
        })
    }
    else if (request.url === '/api/name'){
        const fio = 'Новожилов Егор Русланович';
        response.writeHead(200, {'Content-Type': 'text/plain; charset=utf-8'});
        response.end(fio);
    }
    else if (request.url === '/xmlhttprequest'){
        let html = fs.readFileSync('./xmlhttprequest.html');
        response.writeHead(200, {'content-type' : 'text/html; charset=utf-8'});
        response.end(html)
    }
    else if (request.url === '/fetch'){
        let read_fetch = fs.readFileSync('./fetch.html');
        response.writeHead(200, {'content-type' : 'text/html; charset=utf-8'});
        response.end(read_fetch)
    }
    else if (request.url === '/jquery'){
        let html = fs.readFileSync('./jquery.html');
        response.writeHead(200, {'content-type' : 'text/html; charset=utf-8'});
        response.end(html)
    }
    
}).listen(5000)

console.log('Server running at http://localhost:5000/')