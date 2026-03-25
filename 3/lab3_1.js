var http = require('http');
const states = ["norm", "stop", "test", "idle"];
let currentState = "norm";
function showPrompt() {
    process.stdout.write(`Текущее состояние: ${currentState} > `)
  }
  

process.stdin.setEncoding('utf8');
process.stdin.on('data', (data)=>{
    const input = data.trim();

    if (input === "exit"){
        process.exit(0);
    }
    else if (states.includes(input)){
        currentState = input;
    }
    else{
        Console.log('Ошибка ввода');
    }

    showPrompt();
});

http.createServer(function (request, response) {
    if (request.url === '/'){
        response.writeHead(200, {"content-type": "text/html; charset=utf-8"})
        response.end(`
        <html>
          <body>
            <h1>Текущее состояние приложения: ${currentState}</h1>
          </body>
        </html>
      `)
    }
        
    }
).listen(5000)

console.log('Server running at http://localhost:5000/')