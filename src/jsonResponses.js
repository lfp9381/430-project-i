const fs = require('fs');
//const dex = {};

// Loading JSON asynchronously
fs.readFile('./data/pokedex.json', 'utf8', (err, data) => {
    if (err) {
        console.error('Error reading file:', err);
        return;
    }
    dex = JSON.parse(data);
    console.log(dex);
});

const respond = (request, response, status, dataObj = {}) => {
    const data = JSON.stringify(dataObj);
    const headers = {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data, 'utf8'),
    }

    response.writeHead(status, headers);
    if (request.method !== 'HEAD' && status !== 204) {
        response.write(data);
    }
    response.end();
};

// GET for returning all pokemon
const getPokemon = (request, response) => {
    const responseJson = {
        dex: dex,
    }

    return respond(request, response, 200, responseJson);
};

// GET for returning all pokemon of a specific type
// !!! Currently hardcoded to only search for Fire type for demonstration purposes
const getPokemonByType = (request, response) => {

    let dexy = {};
    for (let mon in dex) {
        if ((JSON.stringify(dex[mon].type)).includes("Fire")) {
            dexy[dex[mon].id] = dex[mon];
        }
    }

    const responseJson = {
        dex: dexy,
    }

    return respond(request, response, 200, responseJson);
};

// GET for returning all pokemon with a specific weakness
// !!! Currently hardcoded to only search for Bug weakness for demonstration purposes
const getPokemonByWeakness = (request, response) => {

    let dexy = {};
    for (let mon in dex) {
        if ((JSON.stringify(dex[mon].weaknesses)).includes("Bug")) {
            dexy[dex[mon].id] = dex[mon];
        }
    }

    const responseJson = {
        dex: dexy,
    }

    return respond(request, response, 200, responseJson);
};

// GET for returning pokemon by name
// !!! Currently hardcoded to only search for 'King' for demonstration purposes
const getPokemonByName = (request, response) => {

    let searchTerm = 'king'.toLowerCase();

    let dexy = {};
    for (let mon in dex) {
        if ((JSON.stringify(dex[mon].name)).toLowerCase().includes(searchTerm)) {
            dexy[dex[mon].id] = dex[mon];
        }
    }

    const responseJson = {
        dex: dexy,
    }

    return respond(request, response, 200, responseJson);
};

// 404 - Not found
const notFound = (request, response) => {
    const responseJson = {
        message: 'The page you are looking for was not found',
        id: 'notFound',
    };

    return respond(request, response, 404, responseJson);
}

// Code after server instructs to add a pokemon
const addPokemon = (request, response) => {

    let id = request.body.num - 1;

    // 400 - Missing name and/or number
    if (!request.body || (!request.body.name && !(dex[id])) || !request.body.num) {
        return respond(request, response, 400, {
            message: 'Name and number are required',
            id: 'addMissingParams'
        });
    }

    // 204 - Matches existing number - so, update that Pokemon
    if (dex[id]) {

        // If user inputted a value for a field, change that Pokemon's value for that field
        if (request.body.name) { dex[id].name = request.body.name; }
        if (request.body.img) { dex[id].img = request.body.img; }
        if (request.body.type) { dex[id].type = request.body.type; }
        if (request.body.height) { dex[id].height = request.body.height; }
        if (request.body.weight) { dex[id].weight = request.body.weight; }
        if (request.body.weaknesses) { dex[id].weaknesses = request.body.weaknesses; }
        if (request.body.next_evolution) { dex[id].next_evolution = request.body.next_evolution; }
        return respond(request, response, 204);
    }

    // 201 - Otherwise, success. New Pokemon to be added
    // Instead of ID-ing the data by the name (obj[request.body.name]) we will use an internally tracked ID number
    dex[id] = {
        id: request.body.num, // ID is assigned 'automatically' based on number
        name: request.body.name,
        num: request.body.num,
        img: request.body.img,
        type: request.body.type,
        height: request.body.height,
        weight: request.body.weight,
        weaknesses: request.body.weaknesses,
        next_evolution: request.body.next_evolution,
    };

    return respond(request, response, 201, { newPokemon: dex[id] });
}

module.exports = {
    getPokemon,
    getPokemonByType,
    getPokemonByWeakness,
    getPokemonByName,
    notFound,
    addPokemon,
}