const { webcrypto } = require('crypto');
const fs = require('fs');
const { watch } = require('fs/promises');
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

// GET for returning all pokemon of a specific type or types
const getPokemonByType = (request, response, userFilter) => {

    let dexy = dex;

    // Enables checking for double-typed Pokemon
    let searchTerm = userFilter.toLowerCase().split(',');
    for (let searchType of searchTerm) {
        dexy = dexy.filter(m => m.type.some(t => t.toLowerCase() === searchType.toLowerCase()));
    }

    const responseJson = {
        dex: dexy,
    }

    return respond(request, response, 200, responseJson);
};

// GET for returning all pokemon with a specific weakness or weaknesses
const getPokemonByWeakness = (request, response, userFilter) => {

    let dexy = dex;

    // Enables checking for any amount of weaknesses
    let searchTerm = userFilter.toLowerCase().split(',');
    for (let searchWeak of searchTerm) {
        dexy = dexy.filter(m => m.weaknesses.some(t => t.toLowerCase() === searchWeak.toLowerCase()));
    }

    const responseJson = {
        dex: dexy,
    }

    return respond(request, response, 200, responseJson);
};

// GET for returning pokemon by name
const getPokemonByName = (request, response, userFilter) => {

    let searchTerm = userFilter.toLowerCase();
    const dexy = dex.filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()));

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

    // 400 - Missing name and/or number
    if (!request.body || (!request.body.name && !(dex[id])) || !request.body.num) {
        return respond(request, response, 400, {
            message: 'Name and number are required',
            id: 'addMissingParams'
        });
    }

    // 204 - Matches existing number - so, update that Pokemon
    const idCheck = dex.find(p => Number(p.num) === Number(request.body.num));
    console.log(idCheck)
    console.log(request.body.num)
    if (idCheck) {

        // If user inputted a value for a field, change that Pokemon's value for that field
        if (request.body.name) { idCheck.name = request.body.name; }
        if (request.body.img) { idCheck.img = request.body.img; }
        if (request.body.type) { idCheck.type = request.body.type; }
        if (request.body.height) { idCheck.height = request.body.height; }
        if (request.body.weight) { idCheck.weight = request.body.weight; }
        if (request.body.weaknesses) { idCheck.weaknesses = request.body.weaknesses; }
        if (request.body.next_evolution) { idCheck.next_evolution = request.body.next_evolution; }
        return respond(request, response, 204);
    }

    // 201 - Otherwise, success. New Pokemon to be added
    newPokemon = {
        id: dex.length + 1, // ID is assigned 'automatically' based on dex length
        name: request.body.name,
        num: request.body.num,
        img: request.body.img,
        type: request.body.type,
        height: request.body.height,
        weight: request.body.weight,
        weaknesses: request.body.weaknesses,
        next_evolution: request.body.next_evolution,
    }

    dex.push(newPokemon);

    return respond(request, response, 201, { newPokemon: newPokemon });
}

module.exports = {
    getPokemon,
    getPokemonByType,
    getPokemonByWeakness,
    getPokemonByName,
    notFound,
    addPokemon,
}