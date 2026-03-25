const fs = require('fs');
const path = require('path');

module.exports = function(staticDir) {

    const MIME = {
        html: "text/html",
        css: "text/css",
        js: "text/javascript",
        png: "image/png",
        docx: "application/msword",
        json: "application/json",
        xml: "application/xml",
        mp4: "video/mp4"
    };

    return function(req, res) {

        if (req.method !== "GET") {
            res.writeHead(405);
            res.end("Method Not Allowed");
            return;
        }

        let urlPath = req.url === "/" ? "/index.html" : req.url;

        let filePath = path.join(staticDir, urlPath);

        let ext = path.extname(filePath).substring(1);

        if (!MIME[ext]) {
            res.writeHead(404);
            res.end("Not Found");
            return;
        }

        fs.readFile(filePath, (err, data) => {

            if (err) {
                res.writeHead(404);
                res.end("File Not Found");
                return;
            }

            res.writeHead(200, {
                "Content-Type": MIME[ext]
            });

            res.end(data);
        });
    }
}