const http = require('http');
const fs = require('fs');
const url = require('url');
const querystring = require('querystring');
let xmlbuilder = require("xmlbuilder");
let parseString = require("xml2js").parseString;
const path = require('path');
const mp = require("multiparty");

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url);
    const query = querystring.parse(parsedUrl.query);
    const pathParts = req.url.split('/');
    let xmlbuild = (obj) => {
        let rc = "<result>parse error</result>";
        try {
            let sum = 0;
            let concat = "";
            let xmldoc = xmlbuilder.create("response").att("request", obj.request.$.id);

            obj.request.x.map((e, i) => {
                sum += parseInt(e.$.value);
            });

            obj.request.m.map((e, i) => {
                concat += String(e.$.value);
            });
            xmldoc.ele("sum", { element: "x", result: sum });
            xmldoc.ele("concat", { element: "m", result: concat });

            rc = xmldoc.toString({ pretty: true });
        } catch (e) {
            console.log(e);
        }
        return rc;
    };

    const urlConnect = req.url;

    if (urlConnect === '/connection' && req.method === "GET") {
        let num = server.keepAliveTimeout;
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`Текущее значение параметра KeepAliveTimeout = ${num}`);
    }
    else if (urlConnect.startsWith('/connection/set=')) {

        const value = urlConnect.split('=')[1];
        const num = parseInt(value);

        server.keepAliveTimeout = num;

        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`Установлено новое значение параметра KeepAliveTimeout = ${num}`);
    }
    else if (req.url === '/headers' && req.method === "GET") {
        res.writeHead(200, {
            'Content-Type': 'text/plain; charset=utf-8',
            'X-My-Header': 'HelloWorld'
        });
        for (let key in req.headers) {
            res.write(`${key}: ${req.headers[key]}\n`);
        }
        res.end();
    }
    else if (parsedUrl.pathname === '/parameter') {
        const numX = parseFloat(query.x);
        const numY = parseFloat(query.y);

        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        if (!isNaN(numX) && !isNaN(numY)) {
            res.write(`Сумма: ${numX + numY}`);
            res.write(`Разность: ${numX - numY}`);
            res.write(`Произведение: ${numX * numY}`);

            if (numY !== 0) {
                res.write(`Частное: ${numX / numY}`);
            } else {
                res.write('Частное: деление на 0 невозможно');
            }
        }
        else {
            res.write('Ошибка: x и y должны быть числами');
        }
        res.end();
    }
    else if (pathParts[1] === 'parameter') {
        const numX = parseFloat(pathParts[2]);
        const numY = parseFloat(pathParts[3]);
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        if (!isNaN(numX) && !isNaN(numY)) {
            res.write(`Сумма: ${numX + numY}`);
            res.write(`Разность: ${numX - numY}`);
            res.write(`Произведение: ${numX * numY}`);

            if (numY !== 0) {
                res.write(`Частное: ${numX / numY}`);
            } else {
                res.write('Частное: деление на 0 невозможно');
            }
        }
        else {
            res.end(`URI: ${req.url}`);
            return;
        }
        res.end();
    }
    else if (req.url === '/close') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Сервер будет остановлен через 10 секунд...');

        setTimeout(() => {
            console.log('Сервер остановлен');
            process.exit(0);
        }, 10000);
    }
    else if (req.url === '/socket') {
        const clientIP = req.socket.remoteAddress;
        const clientPort = req.socket.remotePort;

        const serverIP = req.socket.localAddress;
        const serverPort = req.socket.localPort;

        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });

        res.write(`IP клиента: ${clientIP}\n`);
        res.write(`Порт клиента: ${clientPort}\n`);
        res.write(`IP сервера: ${serverIP}\n`);
        res.write(`Порт сервера: ${serverPort}\n`);

        res.end();
    }
    else if (req.url === '/req-data') {
        let body = '';
        req.on('data', chunk => {
            console.log('Получен кусок данных:', chunk.length, 'байт');
            body += chunk;
        });

        req.on('end', () => {
            res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.write('Данные получены!\n\n');
            res.write(`Длина полученного сообщения: ${body.length} байт\n`);
            res.write('Содержимое:\n');
            res.write(body);
            res.end();
        });
    }

    else if (parsedUrl.pathname === '/resp-status') {
        let statusCode = parseInt(url.parse(req.url, true).query.code);
        let mess = url.parse(req.url, true).query.mess;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');

        res.statusCode = statusCode;
        res.statusMessage = mess;
        res.write(`status code: ${res.statusCode}, status message: ${res.statusMessage}`);
        res.end();
    }
    else if (req.url === '/formparameter' && req.method === "GET") {
        res.write(fs.readFileSync('./formparameter.html'));
        res.end();
    }
    else if (req.url === '/formparameter' && req.method === "POST") {
        let obj = "";
        req.on("data", data => {
            obj += data;
        });
        req.on("end", () => {
            let result = querystring.parse(obj);
            res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
            res.write(`text: ${result.text}\n`);
            res.write(`number: ${result.number}\n`);
            res.write(`date: ${result.date}\n`);
            res.write(`checkbox: ${result.checkbox}\n`);
            res.write(`radio: ${result.radio}\n`);
            res.write(`textarea: ${result.textarea}\n`);
            res.write(`send: ${result.send}\n`);
            res.end();
        });
    }
    else if (req.url === '/json' && req.method === "POST") {
        let jsonData = "";
        req.on("data", data => {
            jsonData += data;
        });
        req.on("end", () => {
            let result = JSON.parse(jsonData);
            let comment = "Ответ";
            let sum = result.x + result.y;
            let concat = `${result.s}: ${result.o.surname}, ${result.o.name}`;
            let length = result.m.length;
            res.writeHead(200, { "Content-Type": "text/json; charset=utf-8" });
            res.end(JSON.stringify(
                {
                    "__comment": comment,
                    "x_plus_y": sum,
                    "Concatination_s_o": concat,
                    "Length_m": length
                }
            ));
        });
    }
    else if (req.url === '/xml' && req.method === "POST") {
        let xmltxt = "";
        req.on("data", data => {
            xmltxt += data;
        });
        req.on("end", () => {
            parseString(xmltxt, (err, result) => {
                if (err) res.end("bad xml");
                else {
                    res.writeHead(200, { "Content-Type": "text/xml; charset=utf-8" });
                    res.end(xmlbuild(result));
                }
            });
        });
    }
    else if (req.url === '/files' && req.method === "GET") {
        fs.readdir("./static", (err, files) => {
            res.setHeader("X-static-files-count", files.length);
            res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
            res.end(`${files.length}`);
        });
    }
    else if (req.url.startsWith('/files/') && req.method === "GET") {
        const filename = decodeURIComponent(req.url.slice(7));
        const filepath = path.join(__dirname, 'static', filename);

        fs.stat(filepath, (err, stats) => {
            if (err || !stats.isFile()) {
                res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
                res.end("File Not Found");
                return;
            }
            const readStream = fs.createReadStream(filepath);
            res.writeHead(200, { "Content-Type": "application/octet-stream" });
            readStream.pipe(res);
        });
    }
    else if (req.url === '/upload' && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(fs.readFileSync("uploadForm.html"));
    }
    else if (req.url === '/upload' && req.method === "POST") {
        let form = new mp.Form({ uploadDir: "./static" }); // вот тут библиотека мультипати
        form.on("field", (name, value) => {
        });
        form.on("file", (name, file) => {
        });

        form.on("error", (err) => {
            res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
            res.end(`${err}`);
        });

        form.on("close", () => {
            res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
            res.end("Файл получен");
        });

        form.parse(req);
    }


    else {
        res.writeHead(404);
        res.end('Not Found');
    }
})

server.listen(3000, () => {
    console.log('http://localhost:3000');
});