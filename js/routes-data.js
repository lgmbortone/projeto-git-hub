/*
  js/routes-data.js

  Define um único objeto global `RoutesDB` que contém uma lista de rotas
  e métodos utilitários para consultar cidades e distâncias.

  Estrutura da rota:
    {
      origin: "Cidade, UF",        // string
      destination: "Cidade, UF",   // string
      distanceKm: 123               // número: distância em quilômetros
    }

  Este arquivo exporta apenas a variável global `RoutesDB`.
*/

var RoutesDB = {
  // Lista de rotas conhecidas (origem, destino, distância em km)
  // Cobertura: capitais e rotas regionais populares no Brasil
  routes: [
    { origin: "São Paulo, SP", destination: "Rio de Janeiro, RJ", distanceKm: 430 },
    { origin: "São Paulo, SP", destination: "Brasília, DF", distanceKm: 1015 },
    { origin: "Rio de Janeiro, RJ", destination: "Brasília, DF", distanceKm: 1148 },
    { origin: "São Paulo, SP", destination: "Campinas, SP", distanceKm: 95 },
    { origin: "Rio de Janeiro, RJ", destination: "Niterói, RJ", distanceKm: 13 },
    { origin: "Belo Horizonte, MG", destination: "Ouro Preto, MG", distanceKm: 100 },
    { origin: "Salvador, BA", destination: "Feira de Santana, BA", distanceKm: 109 },
    { origin: "Fortaleza, CE", destination: "Teresina, PI", distanceKm: 518 },
    { origin: "Recife, PE", destination: "João Pessoa, PB", distanceKm: 120 },
    { origin: "Natal, RN", destination: "Mossoró, RN", distanceKm: 280 },
    { origin: "Curitiba, PR", destination: "Florianópolis, SC", distanceKm: 300 },
    { origin: "Curitiba, PR", destination: "Porto Alegre, RS", distanceKm: 710 },
    { origin: "Porto Alegre, RS", destination: "Florianópolis, SC", distanceKm: 465 },
    { origin: "Belém, PA", destination: "São Luís, MA", distanceKm: 610 },
    { origin: "Belém, PA", destination: "Manaus, AM", distanceKm: 1050 },
    { origin: "Cuiabá, MT", destination: "Campo Grande, MS", distanceKm: 890 },
    { origin: "Goiânia, GO", destination: "Brasília, DF", distanceKm: 210 },
    { origin: "Goiânia, GO", destination: "São Paulo, SP", distanceKm: 840 },
    { origin: "Vitória, ES", destination: "Belo Horizonte, MG", distanceKm: 520 },
    { origin: "Vitória, ES", destination: "Rio de Janeiro, RJ", distanceKm: 530 },
    { origin: "Maceió, AL", destination: "Recife, PE", distanceKm: 250 },
    { origin: "Aracaju, SE", destination: "Maceió, AL", distanceKm: 200 },
    { origin: "São Paulo, SP", destination: "Santos, SP", distanceKm: 70 },
    { origin: "Campinas, SP", destination: "Ribeirão Preto, SP", distanceKm: 310 },
    { origin: "Belo Horizonte, MG", destination: "Uberlândia, MG", distanceKm: 540 },
    { origin: "Cuiabá, MT", destination: "Brasília, DF", distanceKm: 1060 },
    { origin: "Porto Alegre, RS", destination: "Pelotas, RS", distanceKm: 260 },
    { origin: "Salvador, BA", destination: "Aracaju, SE", distanceKm: 330 },
    { origin: "Recife, PE", destination: "Fortaleza, CE", distanceKm: 800 },
    { origin: "João Pessoa, PB", destination: "Natal, RN", distanceKm: 180 },
    { origin: "Natal, RN", destination: "Fortaleza, CE", distanceKm: 537 },
    { origin: "Teresina, PI", destination: "São Luís, MA", distanceKm: 520 },
    { origin: "Palmas, TO", destination: "Goiânia, GO", distanceKm: 690 },
    { origin: "Macapá, AP", destination: "Belém, PA", distanceKm: 650 },
    { origin: "Porto Velho, RO", destination: "Cuiabá, MT", distanceKm: 1500 },
    { origin: "Boa Vista, RR", destination: "Manaus, AM", distanceKm: 820 },
    { origin: "Rio Branco, AC", destination: "Porto Velho, RO", distanceKm: 820 }
  ],

  /*
    getAllCities()
    - Retorna um array único e ordenado alfabeticamente contendo todos os nomes
      de cidades presentes nas rotas (origem + destino).
  */
  getAllCities: function() {
    var cities = new Set();
    this.routes.forEach(function(r) {
      if (r.origin) cities.add(r.origin);
      if (r.destination) cities.add(r.destination);
    });
    // Converter para array e ordenar alfabeticamente (pt-BR)
    return Array.from(cities).sort(function(a,b){ return a.localeCompare(b, 'pt-BR'); });
  },

  /*
    findDistance(origin, destination)
    - Procura a rota entre origin e destination (procurando nos dois sentidos).
    - Normaliza inputs (trim + lowercase) antes de comparar.
    - Retorna a distância em km (number) se encontrada, ou null caso contrário.
  */
  findDistance: function(origin, destination) {
    if (!origin || !destination) return null;
    var norm = function(s){ return String(s).trim().toLowerCase(); };
    var o = norm(origin);
    var d = norm(destination);

    for (var i = 0; i < this.routes.length; i++) {
      var r = this.routes[i];
      var ro = norm(r.origin);
      var rd = norm(r.destination);

      if ((o === ro && d === rd) || (o === rd && d === ro)) {
        return r.distanceKm;
      }
    }

    return null;
  }
};

/* Exemplo de uso (no console):
   RoutesDB.getAllCities();
   RoutesDB.findDistance('São Paulo, SP', 'Rio de Janeiro, RJ'); // 430
*/
