const http = require('http');
const htmlHandler = require('./htmlResponses.js');
const jsonHandler = require('./jsonResponses.js');
const query = require('querystring');

const port = process.env.PORT || process.env.NODE_PORT || 3000;

const parseBody = (request, response, handler) => {
    const body = [];

    request.on('data', (chunk) => {
        body.push(chunk);
    });

    request.on('error', (err) => {
        console.log(err);
        response.status = 400;
        response.end();
    });

    request.on('end', () => {
        const bodyString = Buffer.concat(body).toString();
        request.body = query.parse(bodyString);
        handler(request, response);
    });
};

const handlePost = (request, response) => {
    if (request.parsedUrl.pathname === '/addPokemon') {
        parseBody(request, response, jsonHandler.addPokemon);
    } else {
        jsonHandler.notFound(request, response);
    }
}

const handleGet = (request, response) => {
    switch (request.parsedUrl.pathname) {
        case '/':
            htmlHandler.getIndex(request, response);
            break;
        case '/style.css':
            htmlHandler.getCSS(request, response);
            break;
        case '/getPokemon':
            jsonHandler.getPokemon(request, response);
            break;
        case '/getPokemonByType':
            jsonHandler.getPokemonByType(request, response);
            break;
        case '/getPokemonByWeakness':
            jsonHandler.getPokemonByWeakness(request, response);
            break;
        case '/getPokemonByName':
            jsonHandler.getPokemonByName(request, response);
            break;
        default:
            jsonHandler.notFound(request, response);
            break;
    }
}

const onRequest = (request, response) => {
    const protocol = request.connection.encrypted ? 'https' : 'http';
    const parsedUrl = new URL(request.url, `${protocol}://${request.headers.host}`);
    request.parsedUrl = parsedUrl;

    if (request.method === 'POST') {
        handlePost(request, response);
    } else {
        handleGet(request, response);
    }
}

http.createServer(onRequest).listen(port, () => {
    console.log(`Server running on port ${port}`);
})