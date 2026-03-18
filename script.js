const cores = {
    fire: "#F08030",
    water: "#6890F0",
    grass: "#78C850",
    electric: "#F8D030",
    bug: "#A8B820",
    normal: "#A8A878",
    poison: "#A040A0",
    ground: "#E0C068",
    fairy: "#EE99AC",
    psychic: "#F85888",
    rock: "#B8A038",
    ghost: "#705898",
    ice: "#98D8D8",
    dragon: "#7038F8"
}

let pokemonAtual = 1

// Função principal
async function verPokemon(nome) {

    if (!nome) {
        nome = document.getElementById("buscador").value
    }

    if (!nome) {
        alert("Digite um pokemon")
        return
    }

    // Garante que seja string minúscula
    nome = nome.toString().toLowerCase()

    try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${nome}`)
        if (!response.ok) throw new Error()

        const data = await response.json()
        pokemonAtual = data.id

        const tipo = data.types[0].type.name
        const container = document.getElementById("pikomons")
        container.innerHTML = ""

        const card = document.createElement("div")
        card.classList.add("card-item")
        card.style.background = cores[tipo] || "#777"

        // Sprite principal do Pokémon
        const sprite =
            data.sprites.versions['generation-v']['black-white'].animated.front_default
            || data.sprites.front_default

        // --- EVOLUÇÕES ---
        const speciesResponse = await fetch(data.species.url)
        const speciesData = await speciesResponse.json()
        const evoResponse = await fetch(speciesData.evolution_chain.url)
        const evoData = await evoResponse.json()

        let evolutions = []

        // Função recursiva para varrer todos os "galhos" da evolução
        function extrairEvolucoes(cadeia) {
            // Adiciona o Pokémon atual na lista
            evolutions.push(cadeia.species.name)

            // Se ele tiver evoluções, repete o processo para cada uma delas
            if (cadeia.evolves_to.length > 0) {
                cadeia.evolves_to.forEach(proximaEvo => {
                    extrairEvolucoes(proximaEvo)
                })
            }
        }

        // Inicia a extração a partir da base da cadeia
        extrairEvolucoes(evoData.chain)
        // Função para pegar sprite da evolução
        async function pegarSprite(nomeEvo) {
            const resp = await fetch(`https://pokeapi.co/api/v2/pokemon/${nomeEvo}`)
            const evoData = await resp.json()
            return evoData.sprites.versions['generation-v']['black-white'].animated.front_default
                || evoData.sprites.front_default
        }

        // Pegar sprites das evoluções com animação
        let evolucaoImgs = await Promise.all(
            evolutions.map(async (nomeEvo, index) => {
                const spriteEvo = await pegarSprite(nomeEvo)
                return `<img class="pokemon-img" src="${spriteEvo}" title="${nomeEvo}" style="animation: pop 0.5s ease; animation-delay:${index * 0.2}s; animation-fill-mode:both;">`
            })
        )

        // Monta o card
        // Monta o card
        card.innerHTML = `
            <h2>${data.name.toUpperCase()}</h2>
            <img class="pokemon-img" src="${sprite}" style="animation: pop 0.5s ease; animation-fill-mode:both;">
            <p>ID: ${data.id}</p>
            <p>Peso: ${data.weight}</p>
            <p>Tipo: ${tipo}</p>

            <p>Evoluções:</p>
            <div style="display:flex; gap:5px; justify-content:center; align-items:center; margin-bottom: 15px;">
             ${evolucaoImgs.map((img, index) => {
            if (index < evolucaoImgs.length - 1) {
                return `${img}<span style="margin:0 5px; font-weight:bold; animation: blinkArrow 0.8s infinite;">→</span>`
            } else {
                return img
            }
        }).join('')}
            </div>

            <div class="stat">
                <strong>HP:</strong> ${data.stats[0].base_stat}
                <div class="bar">
                    <div class="progress" style="width:${(data.stats[0].base_stat / 255) * 100}%"></div>
                </div>
            </div>

            <div class="stat">
                <strong>Attack:</strong> ${data.stats[1].base_stat}
                <div class="bar">
                    <div class="progress" style="width:${(data.stats[1].base_stat / 255) * 100}%"></div>
                </div>
            </div>

            <div class="stat">
                <strong>Defense:</strong> ${data.stats[2].base_stat}
                <div class="bar">
                    <div class="progress" style="width:${(data.stats[2].base_stat / 255) * 100}%"></div>
                </div>
            </div>
        `

        container.appendChild(card)

    } catch {
        alert("Pokemon não encontrado")
    }
}

// Navegação
async function pokemonProximo() {
    pokemonAtual++
    await verPokemon(pokemonAtual)
}

async function pokemonAnterior() {
    if (pokemonAtual > 1) {
        pokemonAtual--
        await verPokemon(pokemonAtual)
    }
}

async function pokemonAleatorio() {
    const id = Math.floor(Math.random() * 151) + 1
    await verPokemon(id)
}

// Lista de Pokémon
async function carregarLista() {
    const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=151")
    const data = await response.json()
    const lista = document.getElementById("lista-pokemon")

    data.results.forEach((pokemon, index) => {
        const id = index + 1
        const card = document.createElement("div")
        card.classList.add("poke-mini")
        card.innerHTML = `
            <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png">
            <p>${pokemon.name}</p>
        `
        card.onclick = () => verPokemon(pokemon.name)
        lista.appendChild(card)
    })
}

// Inicialização
carregarLista()
verPokemon(1)

// Enter para buscar
document.getElementById("buscador").addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        verPokemon()
    }
})