/*
  js/config.js

  Define um único objeto global `CONFIG` com fatores de emissão,
  metadados de modos de transporte, configuração de créditos de carbono
  e utilitários para popular o datalist de cidades e preencher automaticamente
  a distância entre origem e destino usando `RoutesDB`.

  Tudo é exposto em um único objeto global: `CONFIG`.
*/

var CONFIG = {
  // Fatores de emissão (kg CO2 por km)
  EMISSION_FACTORS: {
    bicycle: 0,
    car: 0.12,
    bus: 0.089,
    truck: 0.96
  },

  // Metadados para UI sobre os modos de transporte
  TRANSPORT_MODES: {
    bicycle: { label: 'Bicicleta', icon: '🚲', color: '#10b981' },
    car:     { label: 'Carro',     icon: '🚗', color: '#475569' },
    bus:     { label: 'Ônibus',    icon: '🚌', color: '#3b82f6' },
    truck:   { label: 'Caminhão',  icon: '🚛', color: '#f59e0b' }
  },

  // Configuração de créditos de carbono
  CARBON_CREDIT: {
    KG_PER_CREDIT: 1000,
    PRICE_MIN_BRL: 50,
    PRICE_MAX_BRL: 150
  },

  /*
    populateDatalist()
    - Popula o elemento <datalist id="cities-list"> com as cidades
      presentes em RoutesDB (usa RoutesDB.getAllCities()).
  */
  populateDatalist: function() {
    try {
      var list = (typeof RoutesDB !== 'undefined' && RoutesDB.getAllCities) ? RoutesDB.getAllCities() : [];
      var datalist = document.getElementById('cities-list');
      if (!datalist) return;

      // Limpar opções existentes
      datalist.innerHTML = '';

      list.forEach(function(city){
        var opt = document.createElement('option');
        opt.value = city;
        datalist.appendChild(opt);
      });
    } catch (err) {
      // Silencioso - preserve funcionamento se RoutesDB não existir
      // (considere console.warn em desenvolvimento)
      // console.warn('populateDatalist error', err);
    }
  },

  /*
    setupDistanceAutofill()
    - Liga listeners nos inputs #origin, #destination e no checkbox #manual-distance
    - Tentará preencher #distance automaticamente usando RoutesDB.findDistance()
    - Se não encontrar, orienta o usuário a inserir manualmente
  */
  setupDistanceAutofill: function() {
    var originEl = document.getElementById('origin');
    var destEl = document.getElementById('destination');
    var distanceEl = document.getElementById('distance');
    var manualCb = document.getElementById('manual-distance');
    var helpEl = document.getElementById('distance-help');

    function setHelper(text, state) {
      if (!helpEl) return;
      helpEl.textContent = text;
      // state: 'success' | 'warning' | 'default'
      if (state === 'success') helpEl.style.color = '#059669';
      else if (state === 'warning') helpEl.style.color = '#ef4444';
      else helpEl.style.color = '';
    }

    function tryAutofill() {
      if (!originEl || !destEl || !distanceEl) return;
      var o = String(originEl.value || '').trim();
      var d = String(destEl.value || '').trim();

      // if manual override is active, skip autofill
      if (manualCb && manualCb.checked) {
        distanceEl.readOnly = false;
        setHelper('Insira a distância manualmente (km)', 'default');
        return;
      }

      if (!o || !d) {
        distanceEl.value = '';
        distanceEl.readOnly = true;
        setHelper('A distância será preenchida automaticamente', 'default');
        return;
      }

      if (typeof RoutesDB === 'undefined' || !RoutesDB.findDistance) {
        distanceEl.value = '';
        distanceEl.readOnly = true;
        setHelper('Rota não disponível (RoutesDB ausente)', 'warning');
        return;
      }

      var km = RoutesDB.findDistance(o, d);
      if (km !== null && Number.isFinite(km)) {
        distanceEl.value = km;
        distanceEl.readOnly = true;
        setHelper('A distância foi preenchida automaticamente', 'success');
      } else {
        distanceEl.value = '';
        distanceEl.readOnly = true;
        setHelper('Rota não encontrada — marque "Inserir distância manualmente" para preencher manualmente.', 'warning');
      }
    }

    // Wire events
    if (originEl) originEl.addEventListener('change', tryAutofill);
    if (destEl) destEl.addEventListener('change', tryAutofill);
    if (originEl) originEl.addEventListener('blur', tryAutofill);
    if (destEl) destEl.addEventListener('blur', tryAutofill);

    if (manualCb) {
      manualCb.addEventListener('change', function(){
        if (manualCb.checked) {
          if (distanceEl) distanceEl.readOnly = false;
          setHelper('Insira a distância manualmente (km)', 'default');
        } else {
          // re-attempt autofill when manual mode is disabled
          tryAutofill();
        }
      });
    }

    // Inicializar estado ao carregar
    tryAutofill();
  },

  /* Convenience: inicializa comportamentos de UI (popula datalist e habilita autofill)
     Chamá-lo no carregamento do app é uma boa prática.
  */
  init: function() {
    if (typeof document === 'undefined') return;
    this.populateDatalist();
    this.setupDistanceAutofill();
  }
};

/* Se desejar inicializar automaticamente quando o DOM estiver pronto: */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function(){
    try { CONFIG.init(); } catch (e) { /* ignore init errors */ }
  });
}
