const http = require("http");
const url = require("url");
const fs = require('fs')

function factorialAsync(n, callback) {
    if (n === 0 || n === 1) {
      return setImmediate(() => callback(1));
    }
  
    factorialAsync(n - 1, (res) => {
      setImmediate(() => callback(n * res));
    });
  }

const server = http.createServer((request, response) => {
  
  const parsedUrl = url.parse(request.url, true);

  

  if (parsedUrl.pathname === "/fact" && parsedUrl.query.k !== undefined) {
    const k = Number(parsedUrl.query.k);

    if (Number.isInteger(k) && k >= 0) {

        factorialAsync(k, (result) => {
            const responseObj = { k: k, fact: result };
            response.writeHead(200, { "Content-Type": "application/json" });
            response.end(JSON.stringify(responseObj));
        });
    } else {
      response.writeHead(400, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: "Параметр k должен быть неотрицательным целым числом" }));
    }
  }
  else if (parsedUrl.pathname === "/"){
    fs.readFile('fetch.html', (err, data) => {
      response.writeHead(200, {"content-type": "text/html"});
      response.end(data);
    })
  }
  else {
    response.writeHead(404, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ error: "Не найден путь /fact или отсутствует параметр k" }));
  }
});

server.listen(5000, () => {
  console.log("Server running at http://localhost:5000");
});
