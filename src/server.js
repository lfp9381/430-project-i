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
        response.statusCode = 400;
        response.end();
    });

    request.on('end', () => {
        const bodyString = Buffer.concat(body).toString();
        const contentType = request.headers['content-type'];

        // Try/catch for bad JSON from user
        try {
            // Handling both types of POSTs
            if (contentType.includes('application/json')) {
                request.body = JSON.parse(bodyString);
            }
            else if (contentType.includes('application/x-www-form-urlencoded')) {
                request.body = query.parse(bodyString);
            }

            // Converting arrays if necessary
            request.body.type = normalizeArray(request.body.type);
            request.body.weaknesses = normalizeArray(request.body.weaknesses);
            request.body.next_evolution = normalizeArray(request.body.next_evolution);

        } catch (err) {
            response.statusCode = 400;
            response.end(JSON.stringify({ message: 'Invalid JSON input' }));
            return;
        }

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

    const userFilter = request.parsedUrl.searchParams.get('userFilter');

    switch (request.parsedUrl.pathname) {

        // HTML/CSS
        case '/':
        case '/client.html':
            htmlHandler.getIndex(request, response);
            break;
        case '/documentation.html':
            htmlHandler.getDocs(request, response);
            break;
        case '/style.css':
            htmlHandler.getCSS(request, response);
            break;

        // Server
        case '/getPokemon':
            jsonHandler.getPokemon(request, response);
            break;
        case '/getPokemonByType':
            jsonHandler.getPokemonByType(request, response, userFilter);
            break;
        case '/getPokemonByWeakness':
            jsonHandler.getPokemonByWeakness(request, response, userFilter);
            break;
        case '/getPokemonByName':
            jsonHandler.getPokemonByName(request, response, userFilter);
            break;

        // Default (404)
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

// Helper function to prevent problems with arrays when POSTing using type application/json - for if they are strings, or nonexistent
const normalizeArray = (arr) => {
    if (Array.isArray(arr)) return arr;
    else if (typeof arr === 'string' && arr) return arr.split(',');
    else return [];
}