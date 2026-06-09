/**
 * VULCAN PROTOCOL - CORE SYSTEM LOGIC
 * SPA controller, Web Audio Synthesizer, Slider calculations & Dynamic template rendering
 */

// --- ESTADO DO SISTEMA ---
const state = {
    currentStepIndex: 0,
    isMuted: false,
    
    // Dados coletados
    gender: '',
    age: '',
    physique: '',
    goalShape: '',
    name: '',
    gymTime: '',
    frequency: '',
    obstacle: '',
    weightVal: 70,
    weightUnit: 'kg',
    goalAmount: '',
    nutrition: '',
    supplement: '',
    sleep: '',
    whatsapp: '',

    // Configurações do slider conforme unidade
    sliderMinKg: 40,
    sliderMaxKg: 250,
    sliderMinLb: 90,
    sliderMaxLb: 550
};

// Ordem estrita das etapas
const stepsOrder = [
    'step-welcome',      // 0
    'step-gender',       // 1
    'step-age',          // 2
    'step-physique',     // 3
    'step-goal-shape',   // 4
    'step-name',         // 5
    'step-gym-time',     // 6
    'step-frequency',    // 7
    'step-obstacle',     // 8
    'step-weight',       // 9
    'step-goal-amount',  // 10
    'step-nutrition',    // 11
    'step-supplement',   // 12
    'step-sleep',        // 13
    'step-processing',   // 14
    'step-capture',      // 15
    'step-result'        // 16
];

// --- SISTEMA DE ÁUDIO RETRÔ (SINTETIZADOR WEB AUDIO API) ---
let audioCtx = null;

function initAudio() {
    if (audioCtx) return;
    try {
        // Inicializa áudio no primeiro clique do usuário
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
        console.warn("Web Audio API não é suportada neste navegador.", e);
    }
}

/**
 * Toca um bipe synth retrô customizado
 * @param {string} type - 'click', 'hover', 'tick', 'success', 'error'
 */
function playSound(type) {
    if (state.isMuted) return;
    initAudio();
    if (!audioCtx) return;

    // Se o contexto estiver suspenso (políticas de autoplay), tenta reativar
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    try {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        const now = audioCtx.currentTime;

        if (type === 'click') {
            // Bipe agudo, seco e clássico de jogo retrô
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);
            gainNode.gain.setValueAtTime(0.15, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (type === 'hover') {
            // Cliquinho leve e de alta frequência
            osc.type = 'sine';
            osc.frequency.setValueAtTime(900, now);
            gainNode.gain.setValueAtTime(0.05, now);
            gainNode.gain.exponentialRampToValueAtTime(0.005, now + 0.04);
            osc.start(now);
            osc.stop(now + 0.04);
        } else if (type === 'tick') {
            // Som de catraca / click mecânico curto
            osc.type = 'square';
            // Frequência varia conforme peso atual para dar feedback tátil incrível
            const baseFreq = 180 + (state.weightVal * 1.5);
            osc.frequency.setValueAtTime(baseFreq, now);
            gainNode.gain.setValueAtTime(0.04, now);
            gainNode.gain.setValueAtTime(0, now + 0.015);
            osc.start(now);
            osc.stop(now + 0.02);
        } else if (type === 'error') {
            // Buzzer grave duplo
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(120, now);
            osc.frequency.setValueAtTime(100, now + 0.08);
            gainNode.gain.setValueAtTime(0.12, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
            osc.start(now);
            osc.stop(now + 0.2);
        } else if (type === 'success') {
            // Arpeggio retrô ascendente estilo vitória NES
            const freqs = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
            freqs.forEach((freq, idx) => {
                const noteTime = now + (idx * 0.08);
                const noteOsc = audioCtx.createOscillator();
                const noteGain = audioCtx.createGain();
                noteOsc.connect(noteGain);
                noteGain.connect(audioCtx.destination);
                
                noteOsc.type = 'triangle';
                noteOsc.frequency.setValueAtTime(freq, noteTime);
                noteGain.gain.setValueAtTime(0.08, noteTime);
                noteGain.gain.exponentialRampToValueAtTime(0.005, noteTime + 0.12);
                
                noteOsc.start(noteTime);
                noteOsc.stop(noteTime + 0.12);
            });
        }
    } catch (err) {
        console.error("Erro ao reproduzir sintetizador:", err);
    }
}

// Configuração do botão de controle de áudio
const soundToggleBtn = document.getElementById('soundToggle');
if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.isMuted = !state.isMuted;
        
        const label = soundToggleBtn.querySelector('.sound-status-label');
        const icon = soundToggleBtn.querySelector('.icon-speaker');

        if (state.isMuted) {
            label.textContent = "SOM: OFF";
            soundToggleBtn.classList.add('muted');
            soundToggleBtn.style.opacity = '0.5';
            soundToggleBtn.style.borderColor = '#4c566a';
        } else {
            label.textContent = "SOM: ON";
            soundToggleBtn.classList.remove('muted');
            soundToggleBtn.style.opacity = '1';
            soundToggleBtn.style.borderColor = 'var(--neon-green)';
            initAudio();
            playSound('click');
        }
    });
}

// Adiciona som de hover aos botões clicáveis
document.addEventListener('mouseover', (e) => {
    if (e.target.classList.contains('card-button') || 
        e.target.classList.contains('retro-btn-large') || 
        e.target.classList.contains('list-option') ||
        e.target.closest('.card-button') ||
        e.target.closest('.retro-btn-large')) {
        playSound('hover');
    }
});


// --- LÓGICA DE NAVEGAÇÃO ENTRE ETAPAS ---

function showStep(stepId) {
    // Esconder todas as seções
    const slides = document.querySelectorAll('.step-slide');
    slides.forEach(slide => slide.classList.remove('active'));

    // Exibir slide selecionado
    const activeSlide = document.getElementById(stepId);
    if (activeSlide) {
        activeSlide.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Gerenciar exibição da barra de progresso LCD
    const progressWrapper = document.getElementById('progressBarWrapper');
    const stepIndex = stepsOrder.indexOf(stepId);

    // Barra de progresso visível apenas nas etapas de perguntas (1 a 13)
    if (stepIndex >= 1 && stepIndex <= 13) {
        progressWrapper.style.display = 'block';
        updateProgressBar(stepIndex);
    } else {
        progressWrapper.style.display = 'none';
    }

    // Trigger de ações de tela específicas
    if (stepId === 'step-processing') {
        startProcessingScreen();
    } else if (stepId === 'step-result') {
        renderResultsScreen();
    }
}

function nextStep() {
    playSound('click');
    if (state.currentStepIndex < stepsOrder.length - 1) {
        state.currentStepIndex++;
        showStep(stepsOrder[state.currentStepIndex]);
    }
}

function prevStep() {
    playSound('click');
    if (state.currentStepIndex > 0) {
        state.currentStepIndex--;
        showStep(stepsOrder[state.currentStepIndex]);
    }
}

function updateProgressBar(index) {
    const totalQuestions = 13;
    const currentQuestion = index; // Etapa 1 do quiz é index 1
    const percentage = Math.round(((currentQuestion - 1) / (totalQuestions - 1)) * 100);

    const fill = document.getElementById('progressBarFill');
    const label = document.querySelector('.progress-step-label');
    const percentLabel = document.querySelector('.progress-percentage');

    if (fill) fill.style.width = percentage + '%';
    if (label) label.textContent = `DIAGNÓSTICO: ETAPA ${currentQuestion}/${totalQuestions}`;
    if (percentLabel) percentLabel.textContent = percentage + '%';
}


// --- COLETORES DE DADOS POR ETAPA ---

function selectGender(gender) {
    state.gender = gender;
    // Ajustar cores base do sistema conforme gênero (ex: verde para homem, ciano para mulher)
    const root = document.documentElement;
    if (gender === 'mulher') {
        root.style.setProperty('--neon-green', 'var(--neon-cyan)');
        root.style.setProperty('--neon-green-glow', 'var(--neon-cyan-glow)');
        root.style.setProperty('--neon-green-dim', '#00c3d9');
    } else {
        root.style.setProperty('--neon-green', '#39ff14');
        root.style.setProperty('--neon-green-glow', 'rgba(57, 255, 20, 0.4)');
        root.style.setProperty('--neon-green-dim', '#2cd60f');
    }
    nextStep();
}

function selectAge(ageRange) {
    state.age = ageRange;
    nextStep();
}

function selectPhysique(physique) {
    state.physique = physique;
    nextStep();
}

function selectGoalShape(shape) {
    state.goalShape = shape;
    nextStep();
}

function submitName() {
    const nameInput = document.getElementById('userNameInput');
    const nameVal = nameInput.value.trim();
    const errorMsg = document.getElementById('nameError');

    if (nameVal.length < 2) {
        playSound('error');
        errorMsg.style.display = 'block';
        nameInput.classList.add('error');
        nameInput.focus();
        
        // Efeito de shake retrô na caixa de erro
        nameInput.parentElement.classList.add('shake-anim');
        setTimeout(() => {
            nameInput.parentElement.classList.remove('shake-anim');
        }, 500);
        return;
    }

    state.name = nameVal;
    errorMsg.style.display = 'none';
    nameInput.classList.remove('error');

    // Customiza a copy da próxima etapa com o nome capturado
    const nextCaption = document.getElementById('gym-time-caption');
    if (nextCaption) {
        nextCaption.innerHTML = `Certo, <strong style="color:var(--neon-green)">${state.name}</strong>. Vamos à sua experiência:`;
    }

    nextStep();
}

// Captura clique de teclado Enter no input de Nome
const nameInputEl = document.getElementById('userNameInput');
if (nameInputEl) {
    nameInputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            submitName();
        }
    });
}

function selectGymTime(time) {
    state.gymTime = time;
    nextStep();
}

function selectFrequency(freq) {
    state.frequency = freq;
    nextStep();
}

function selectObstacle(obstacleKey) {
    state.obstacle = obstacleKey;
    nextStep();
}


// --- PESO SLIDER INTERATIVO ---

function setWeightUnit(unit) {
    if (state.weightUnit === unit) return;
    playSound('click');
    state.weightUnit = unit;

    // Atualiza classes ativas nos botões de alternância
    document.getElementById('unit-kg').classList.toggle('active', unit === 'kg');
    document.getElementById('unit-lb').classList.toggle('active', unit === 'lb');

    // Elementos do DOM
    const slider = document.getElementById('weightSlider');
    const displayUnit = document.getElementById('weightDisplayUnit');

    displayUnit.textContent = unit;

    // Converte os valores matematicamente e ajusta os limites do slider
    let currentVal = parseInt(slider.value, 10);
    
    if (unit === 'kg') {
        slider.min = state.sliderMinKg;
        slider.max = state.sliderMaxKg;
        // LB para KG: lb / 2.20462
        let converted = Math.round(currentVal / 2.20462);
        converted = Math.max(state.sliderMinKg, Math.min(state.sliderMaxKg, converted));
        slider.value = converted;
        state.weightVal = converted;
    } else {
        slider.min = state.sliderMinLb;
        slider.max = state.sliderMaxLb;
        // KG para LB: kg * 2.20462
        let converted = Math.round(currentVal * 2.20462);
        converted = Math.max(state.sliderMinLb, Math.min(state.sliderMaxLb, converted));
        slider.value = converted;
        state.weightVal = converted;
    }

    updateWeightDisplay(slider.value);
}

function updateWeightDisplay(val) {
    const displayValue = document.getElementById('weightDisplayValue');
    state.weightVal = parseInt(val, 10);
    displayValue.textContent = val;
    
    // Toca som de "tick" sutil com variação de pitch conforme o arraste
    playSound('tick');
}

function submitWeight() {
    // Configurar as opções de meta (Etapa 10) baseadas no diagnóstico de biotipo/sobrepeso
    setupGoalAmountOptions();
    nextStep();
}


// --- CONFIGURAÇÃO DINÂMICA DA ETAPA 10 (METAS QUANTIFICÁVEIS) ---

function setupGoalAmountOptions() {
    const container = document.getElementById('goal-amount-options-container');
    const title = document.getElementById('goal-amount-title');
    const caption = document.getElementById('goal-amount-caption');
    
    container.innerHTML = '';

    // Verifica se o lead é considerado sobrepeso ou tem foco extremo de perda
    const isLossFocused = (state.physique === 'sobrepeso') || (state.goalShape === 'pouco-volume');
    
    if (isLossFocused) {
        caption.textContent = "Definição de Déficit Metabólico:";
        title.textContent = "Quantos quilos de gordura corporal você deseja eliminar?";

        const unit = state.weightUnit;
        const opts = unit === 'kg' 
            ? ['Até 5 kg', 'Entre 5 e 10 kg', 'Entre 10 e 15 kg', 'Mais de 15 kg']
            : ['Até 11 lb', 'Entre 11 e 22 lb', 'Entre 22 e 33 lb', 'Mais de 33 lb'];

        opts.forEach(opt => {
            const card = createGoalCard(opt);
            container.appendChild(card);
        });
    } else {
        caption.textContent = "Definição do Alvo de Volume:";
        title.textContent = "Quantos quilos de massa muscular você quer ganhar?";

        const unit = state.weightUnit;
        const opts = unit === 'kg'
            ? ['Até 5 kg', 'Entre 5 e 8 kg', 'Entre 8 e 12 kg', 'Mais de 12 kg']
            : ['Até 11 lb', 'Entre 11 e 18 lb', 'Entre 18 e 26 lb', 'Mais de 26 lb'];

        opts.forEach(opt => {
            const card = createGoalCard(opt);
            container.appendChild(card);
        });
    }
}

function createGoalCard(text) {
    const card = document.createElement('div');
    card.className = 'option-card small card-button';
    card.innerHTML = `
        <div class="card-outline"></div>
        <div style="font-family:var(--font-header); font-weight:900; font-size:1.3rem; color:var(--neon-green); margin-bottom:5px; text-align:center;">${text}</div>
    `;
    card.addEventListener('click', () => {
        state.goalAmount = text;
        nextStep();
    });
    return card;
}


// --- OUTROS COLETORES ---

function selectNutrition(nutriOption) {
    state.nutrition = nutriOption;
    nextStep();
}

function selectSupplement(suppOption) {
    state.supplement = suppOption;
    nextStep();
}

function selectSleep(sleepOption) {
    state.sleep = sleepOption;
    nextStep();
}


// --- TELA DE CARREGAMENTO / PROCESSAMENTO (ETAPA 14) ---

function startProcessingScreen() {
    const logContainer = document.getElementById('terminalLog');
    const bar = document.getElementById('loaderBarFill');
    const percentText = document.getElementById('loaderPercent');
    
    logContainer.innerHTML = '';
    bar.style.width = '0%';
    percentText.textContent = '0%';

    //Logs que dão sensação de análise computacional pesada e personalizada
    const logs = [
        { progress: 5, text: `> Conectando ao analisador biométrico... OK`, class: '' },
        { progress: 12, text: `> Carregando base de dados de Marcus Vane & Victor Steele... OK`, class: 'cyan' },
        { progress: 20, text: `> Analisando dados nominais: Lead "${state.name.toUpperCase()}"`, class: 'white' },
        { progress: 28, text: `> Gênero biológico: ${state.gender.toUpperCase()} | Faixa etária: ${state.age}`, class: '' },
        { progress: 38, text: `> Estrutura corporal mapeada: ${state.physique.toUpperCase()}`, class: '' },
        { progress: 48, text: `> Ideal estético pretendido: ${state.goalShape.toUpperCase()}`, class: 'cyan' },
        { progress: 55, text: `> Identificando fator limitador de shape: ${state.obstacle.toUpperCase()}`, class: 'white' },
        { progress: 68, text: `> Frequência de treino catalogada: ${state.frequency} | Tempo de ginásio: ${state.gymTime}`, class: '' },
        { progress: 75, text: `> Métrica de massa inicial: ${state.weightVal} ${state.weightUnit.toUpperCase()}`, class: '' },
        { progress: 83, text: `> Cruzando hábitos alimentares: ${state.nutrition.toUpperCase()}`, class: '' },
        { progress: 90, text: `> Calculando curvas de síntese proteica e fator de sono...`, class: 'cyan' },
        { progress: 95, text: `> Gerando plano metabólico customizado de 120 dias...`, class: 'white' },
        { progress: 100, text: `> PROTOCOLO VULCAN GERADO COM SUCESSO. EXIBINDO RESULTADOS.`, class: 'green' }
    ];

    let currentPercent = 0;
    let logIndex = 0;

    // Inicializa carrossel de depoimentos integrado
    initSocialProofCarousel();

    const interval = setInterval(() => {
        if (currentPercent < 100) {
            currentPercent += 1;
            percentText.textContent = currentPercent + '%';
            bar.style.width = currentPercent + '%';

            // Verifica se há alguma linha de terminal para injetar nessa porcentagem
            if (logIndex < logs.length && currentPercent >= logs[logIndex].progress) {
                const line = document.createElement('p');
                line.className = 'log-line ' + logs[logIndex].class;
                line.textContent = logs[logIndex].text;
                logContainer.appendChild(line);
                logContainer.scrollTop = logContainer.scrollHeight;
                logIndex++;
                playSound('tick'); // Cliquinho rápido de log sendo escrito
            }
        } else {
            clearInterval(interval);
            playSound('success');
            setTimeout(() => {
                nextStep(); // Avança para a Etapa 15 (Captura de WhatsApp)
            }, 600);
        }
    }, 45); // Tempo total de ~4.5 segundos
}

// Carrossel de depoimentos na tela de processamento
let carouselInterval = null;
function initSocialProofCarousel() {
    const track = document.getElementById('carouselTrack');
    const slides = document.querySelectorAll('.carousel-slide-item');
    const dotsContainer = document.getElementById('carouselDots');
    
    if (carouselInterval) clearInterval(carouselInterval);
    dotsContainer.innerHTML = '';

    let activeIndex = 0;
    
    // Cria os pontinhos de controle do carrossel
    slides.forEach((_, idx) => {
        const dot = document.createElement('span');
        dot.className = 'dot' + (idx === 0 ? ' active' : '');
        dot.addEventListener('click', () => {
            goToSlide(idx);
        });
        dotsContainer.appendChild(dot);
    });

    function goToSlide(index) {
        activeIndex = index;
        track.style.transform = `translateX(-${index * 100}%)`;
        
        // Atualiza os pontinhos
        const dots = dotsContainer.querySelectorAll('.dot');
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === index);
        });
    }

    // Roda o carrossel a cada 1.8 segundos automaticamente
    carouselInterval = setInterval(() => {
        let nextIdx = activeIndex + 1;
        if (nextIdx >= slides.length) nextIdx = 0;
        goToSlide(nextIdx);
    }, 1800);
}


// --- FORMULÁRIO DE CAPTURA DO WHATSAPP (ETAPA 15) ---

const whatsappInput = document.getElementById('userWhatsappInput');

if (whatsappInput) {
    // Máscara dinâmica de telefone brasileiro (XX) XXXXX-XXXX
    whatsappInput.addEventListener('input', (e) => {
        let value = e.target.value;
        value = value.replace(/\D/g, ""); // Remove não-dígitos
        
        if (value.length > 0) {
            value = "(" + value;
        }
        if (value.length > 3) {
            value = value.slice(0, 3) + ") " + value.slice(3);
        }
        if (value.length > 10) {
            // Se for celular de 9 dígitos (XX) 9XXXX-XXXX
            value = value.slice(0, 10) + "-" + value.slice(10, 14);
        } else if (value.length > 9) {
            // Se for telefone fixo de 8 dígitos (XX) XXXX-XXXX
            value = value.slice(0, 9) + "-" + value.slice(9, 13);
        }

        e.target.value = value.slice(0, 15);
    });

    whatsappInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            submitWhatsapp();
        }
    });
}

function submitWhatsapp() {
    const errorMsg = document.getElementById('whatsappError');
    const rawNumber = whatsappInput.value.replace(/\D/g, "");

    // Telefones brasileiros válidos têm de 10 a 11 dígitos
    if (rawNumber.length < 10 || rawNumber.length > 11) {
        playSound('error');
        errorMsg.style.display = 'block';
        whatsappInput.classList.add('error');
        whatsappInput.focus();
        whatsappInput.parentElement.classList.add('shake-anim');
        setTimeout(() => {
            whatsappInput.parentElement.classList.remove('shake-anim');
        }, 500);
        return;
    }

    state.whatsapp = whatsappInput.value;
    errorMsg.style.display = 'none';
    whatsappInput.classList.remove('error');

    nextStep(); // Vai para a tela de resultados
}


// --- TELA DE RESULTADOS PERSONALIZADOS E GRÁFICOS (ETAPA 16) ---

function renderResultsScreen() {
    // Personalização nominal da Headline
    document.getElementById('resultHeadlineName').textContent = `Parabéns, ${state.name}!`;

    // Define a promessa dinâmica baseada na meta quantificada (Massa vs Perda)
    const isLossFocused = (state.physique === 'sobrepeso') || (state.goalShape === 'pouco-volume');
    const promise = document.getElementById('resultSubHeadlinePromise');
    const bulletTitle1 = document.getElementById('bullet-title-1');
    const bulletDesc1 = document.getElementById('bullet-desc-1');
    const breakerText = document.getElementById('resultBreakerText');

    if (isLossFocused) {
        // Reduzir gordura
        promise.innerHTML = `Identificamos que seu organismo tem potencial para <span style="color:var(--neon-green)">eliminar ${state.goalAmount} de gordura corporal</span> nos próximos <span style="color:var(--neon-green)">120 dias</span>.`;
        bulletTitle1.textContent = "Definição Acelerada";
        bulletDesc1.textContent = `Sua bioestrutura está qualificada para queimar até ${state.goalAmount} de tecido adiposo preservando massa magra sob a metodologia.`;
        
        // Ajusta a quebra de crenças sobre emagrecimento
        breakerText.innerHTML = `
            O problema do acúmulo de gordura não é sua genética lenta. Não é a falta de cardio excessivo. É o fato de seu treino comum não recrutar as mitocôndrias musculares profundas através de <strong>tensão constante</strong>. Fazer horas de esteira sem a musculação correta vai apenas desacelerar seu metabolismo.
        `;
    } else {
        // Ganhar massa muscular
        promise.innerHTML = `Foi identificado que seu corpo tem potencial para <span style="color:var(--neon-green)">ganhar de ${state.goalAmount} de massa muscular magra</span> nos próximos <span style="color:var(--neon-green)">120 dias</span>.`;
        bulletTitle1.textContent = "Hipertrofia Acelerada";
        bulletDesc1.textContent = `Seu metabolismo está perfeitamente qualificado para ganhar de ${state.goalAmount} de fibras densas e estruturadas em 4 meses.`;

        // Ajusta a quebra de crenças sobre ganho de massa
        if (state.obstacle === 'genetica') {
            breakerText.innerHTML = `
                O problema do seu shape não é sua genética de ectomorfo ou o fato de ser natural. É a falta de <strong>tensão mecânica excêntrica aplicada</strong> nas fibras certas. Sem uma divisão ideal de volume que evite o catabolismo, você está apenas queimando os ganhos que tanto luta para ter.
            `;
        } else if (state.obstacle === 'estagnacao') {
            breakerText.innerHTML = `
                A sua estagnação não acontece por falta de esforço. Seu corpo simplesmente se adaptou ao treino comercial comum. Para quebrar o platô biológico e forçar novas miofibrilas, você precisa aplicar o <strong>sistema de choques mecânicos progressivos</strong> que atua nas fibras profundas.
            `;
        } else {
            breakerText.innerHTML = `
                O problema do seu ganho muscular não é a sua genética. Não é a falta de hormônio sintético. É que os treinos comuns de academia comercial não recrutam as miofibrilas mais profundas. Sem <strong>tensão mecânica localizada no limiar de ruptura</strong>, você apenas gasta energia sem gerar hipertrofia real.
            `;
        }
    }

    // Força o reinício das animações das linhas do gráfico SVG
    const vulcanPath = document.getElementById('vulcanPath');
    const genericPath = document.getElementById('genericPath');
    
    if (vulcanPath && genericPath) {
        vulcanPath.style.animation = 'none';
        genericPath.style.animation = 'none';
        
        // Força reflow
        void vulcanPath.offsetWidth;
        
        vulcanPath.style.animation = 'drawLine 2.2s forwards ease-in-out';
        genericPath.style.animation = 'drawLine 1.8s forwards ease-in-out';
    }
}


// --- REDIRECIONAMENTO FINAL (ETAPA 17) ---

function redirectToSales() {
    playSound('success');
    
    // Constrói os parâmetros do lead para passar via URL para a página de vendas
    const params = new URLSearchParams({
        name: state.name,
        gender: state.gender,
        goal: state.goalAmount,
        physique: state.physique,
        whatsapp: state.whatsapp,
        weight: state.weightVal + ' ' + state.weightUnit
    });

    // Animação de fade-out CRT na transição
    document.body.classList.add('crt-screen-off');

    setTimeout(() => {
        window.location.href = 'https://pay.kirvano.com/9ddbac4b-feae-4205-aab7-f1767ca4712c?' + params.toString();
    }, 600); // Aguarda o fim da animação de desligar tela de tubo
}
