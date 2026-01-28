/*
  js/calculator.js

  Define um único objeto global `Calculator` com funções para calcular
  emissões, comparação entre modos, economias e estimativas de créditos
  de carbono. As funções usam os fatores presentes em `CONFIG`.

  Todas as funções retornam números arredondados conforme especificado.
*/

var Calculator = {
  /*
    calculateEmission(distanceKm, transportMode)
    - Usa o fator de emissão (kg CO2 por km) presente em CONFIG.EMISSION_FACTORS
    - Calcula: emission = distanceKm * factor
    - Retorna o resultado arredondado para 2 casas decimais.
  */
  calculateEmission: function(distanceKm, transportMode) {
    var factor = (CONFIG && CONFIG.EMISSION_FACTORS && CONFIG.EMISSION_FACTORS[transportMode] !== undefined)
      ? Number(CONFIG.EMISSION_FACTORS[transportMode])
      : null;

    var d = Number(distanceKm);
    if (factor === null || !Number.isFinite(d)) return null;

    var emission = d * factor;
    return Math.round(emission * 100) / 100; // 2 decimals
  },

  /*
    calculateAllModes(distanceKm)
    - Para cada modo definido em CONFIG.EMISSION_FACTORS calcula a emissão
      para a distância informada.
    - Usa a emissão do carro ('car') como baseline e calcula a porcentagem
      de cada modo em relação ao carro: (emission / carEmission) * 100
    - Retorna um array de objetos: { mode, emission, percentageVsCar }
    - O array é ordenado pela emissão (menor para maior).
  */
  calculateAllModes: function(distanceKm) {
    var results = [];
    if (!CONFIG || !CONFIG.EMISSION_FACTORS) return results;

    var modes = Object.keys(CONFIG.EMISSION_FACTORS);
    var carEmission = null;

    // Primeiro calcule todas as emissões
    modes.forEach(function(mode) {
      var e = Calculator.calculateEmission(distanceKm, mode);
      if (mode === 'car') carEmission = e;
      results.push({ mode: mode, emission: e });
    });

    // Agora calcule percentageVsCar para cada item
    results = results.map(function(item){
      var pct = null;
      if (Number.isFinite(item.emission) && Number.isFinite(carEmission) && carEmission !== 0) {
        pct = (item.emission / carEmission) * 100;
        pct = Math.round(pct * 100) / 100; // 2 decimals
      }
      return { mode: item.mode, emission: item.emission, percentageVsCar: pct };
    });

    // Ordenar por emissão (menor primeiro). Tratamos null como grande para fim da lista.
    results.sort(function(a,b){
      var va = (Number.isFinite(a.emission) ? a.emission : Number.POSITIVE_INFINITY);
      var vb = (Number.isFinite(b.emission) ? b.emission : Number.POSITIVE_INFINITY);
      return va - vb;
    });

    return results;
  },

  /*
    calculateSavings(emission, baselineEmission)
    - Calcula a economia em kg: baseline - emission
    - Calcula a porcentagem de economia relativa ao baseline: (saved / baseline) * 100
    - Retorna objeto com valores arredondados para 2 casas decimais.
    - Se baseline for zero ou inválido, percentage será null.
  */
  calculateSavings: function(emission, baselineEmission) {
    var e = Number(emission);
    var b = Number(baselineEmission);
    if (!Number.isFinite(e) || !Number.isFinite(b)) return { savedKg: null, percentage: null };

    var saved = b - e;
    var pct = null;
    if (b !== 0) {
      pct = (saved / b) * 100;
      pct = Math.round(pct * 100) / 100;
    }

    saved = Math.round(saved * 100) / 100;
    return { savedKg: saved, percentage: pct };
  },

  /*
    calculateCarbonCredits(emissionKg)
    - Converte kg de CO2 em créditos, usando CONFIG.CARBON_CREDIT.KG_PER_CREDIT
    - Retorna número arredondado para 4 casas decimais.
  */
  calculateCarbonCredits: function(emissionKg) {
    var kg = Number(emissionKg);
    if (!Number.isFinite(kg) || !CONFIG || !CONFIG.CARBON_CREDIT) return null;

    var per = Number(CONFIG.CARBON_CREDIT.KG_PER_CREDIT) || 1000;
    if (per === 0) return null;

    var credits = kg / per;
    return Math.round(credits * 10000) / 10000; // 4 decimals
  },

  /*
    estimateCreditPrice(credits)
    - Estima preço mínimo, máximo e médio para uma quantidade de créditos
      usando CONFIG.CARBON_CREDIT.PRICE_MIN_BRL e PRICE_MAX_BRL.
    - Retorna { min, max, average } com 2 casas decimais.
  */
  estimateCreditPrice: function(credits) {
    var c = Number(credits);
    if (!Number.isFinite(c) || !CONFIG || !CONFIG.CARBON_CREDIT) return { min: null, max: null, average: null };

    var minPrice = Number(CONFIG.CARBON_CREDIT.PRICE_MIN_BRL) || 0;
    var maxPrice = Number(CONFIG.CARBON_CREDIT.PRICE_MAX_BRL) || 0;

    var min = c * minPrice;
    var max = c * maxPrice;
    var avg = (min + max) / 2;

    // Arredondar para 2 casas
    min = Math.round(min * 100) / 100;
    max = Math.round(max * 100) / 100;
    avg = Math.round(avg * 100) / 100;

    return { min: min, max: max, average: avg };
  }
};

/* Exemplos de uso:
   Calculator.calculateEmission(100, 'car');
   Calculator.calculateAllModes(100);
   Calculator.calculateSavings(10, 20);
   Calculator.calculateCarbonCredits(1500);
   Calculator.estimateCreditPrice(1.5);
*/
