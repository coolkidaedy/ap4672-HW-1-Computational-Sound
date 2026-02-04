
document.addEventListener("DOMContentLoaded", function(event) {

    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const keyboardFrequencyMap = {
    '90': 261.625565300598634,  //Z - C
    '83': 277.182630976872096, //S - C#
    '88': 293.664767917407560,  //X - D
    '68': 311.126983722080910, //D - D#
    '67': 329.627556912869929,  //C - E
    '86': 349.228231433003884,  //V - F
    '71': 369.994422711634398, //G - F#
    '66': 391.995435981749294,  //B - G
    '72': 415.304697579945138, //H - G#
    '78': 440.000000000000000,  //N - A
    '74': 466.163761518089916, //J - A#
    '77': 493.883301256124111,  //M - B
    '81': 523.251130601197269,  //Q - C
    '50': 554.365261953744192, //2 - C#
    '87': 587.329535834815120,  //W - D
    '51': 622.253967444161821, //3 - D#
    '69': 659.255113825739859,  //E - E
    '82': 698.456462866007768,  //R - F
    '53': 739.988845423268797, //5 - F#
    '84': 783.990871963498588,  //T - G
    '54': 830.609395159890277, //6 - G#
    '89': 880.000000000000000,  //Y - A
    '55': 932.327523036179832, //7 - A#
    '85': 987.766602512248223,  //U - B
}



window.addEventListener('keydown', keyDown, false);
window.addEventListener('keyup', keyUp, false);
document.body.style.transition = 'background-color 200ms ease-in-out';
activeOscillators = {}
function keyDown(event) {
    if (!audioCtx) return;
    const key = (event.detail || event.which).toString();
    if (keyboardFrequencyMap[key] && !activeOscillators[key]) {
      changebg()  
      playNote(key);
    }
}

function changebg() {
    const r = Math.floor(Math.random() * 256);
    const g = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 256);
    document.body.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
}
function keyUp(event) {
    const key = (event.detail || event.which).toString();
    if (keyboardFrequencyMap[key] && activeOscillators[key]) {
        const time = audioCtx.currentTime;
        const gainNode = activeOscillators[key].gain;
        gainNode.gain.cancelScheduledValues(time)
        gainNode.gain.setValueAtTime(gainNode.gain.value, time);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, time + adsr.release);
        (activeOscillators[key].osc).stop(time+adsr.release);
        delete activeOscillators[key];
        limitgains();
    }
}
let wavetype = 'sine';
const sineButton = document.querySelector('#sineButton');
sineButton.addEventListener('click', function () {
    wavetype = 'sine';
});
const sawtoothButton = document.querySelector('#sawtoothButton');
sawtoothButton.addEventListener('click', function () {
    wavetype = 'sawtooth';
});
const adsr = {
    attack: 0.01,
    decay: 0.2,
    sustain: 0.5,
    release: 0.3,
}

const globalGain = audioCtx.createGain();

globalGain.gain.setValueAtTime(0.8, audioCtx.currentTime)
globalGain.connect(audioCtx.destination)

function limitgains() {
    const voices = Object.keys(activeOscillators).length;
    if (voices === 0) return;

    const perVoiceGain = 1 / voices;
    const time = audioCtx.currentTime;

    Object.values(activeOscillators).forEach(v => {
        v.gain.gain.cancelAndHoldAtTime(time);
        v.gain.gain.linearRampToValueAtTime(perVoiceGain * adsr.sustain, time + 0.02);
    });
}

function playNote(key) {
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    const time = audioCtx.currentTime
    osc.connect(gainNode).connect(globalGain) //you will need a new gain node for each node to control the adsr of that note
    osc.frequency.setValueAtTime(keyboardFrequencyMap[key], time)
    osc.type = wavetype //choose your favorite waveform
    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(1, time + adsr.attack);
    gainNode.gain.exponentialRampToValueAtTime(adsr.sustain, time + adsr.attack + adsr.decay);
    osc.start();
    activeOscillators[key] = {
        osc: osc,
        gain: gainNode
    };
    limitgains();
  }
});