const http = require('http');
const path = require('path');

const staticModule = require('./static/m07-01');

const staticHandler = staticModule(path.join(__dirname, "static"));

http.createServer((req, res) => {
    staticHandler(req, res);

}).listen(5000, () => {
    console.log("Server running http://localhost:5000");
});