
  let stream       = null;
  let audioCtx     = null;
  let analyser     = null;
  let animFrame    = null;
  let durationInterval = null;
  let clipTimeout  = null;

  let active    = false;
  let peakDb    = -Infinity;
  let startTime = 0;
  let clipCount = 0;
  let clipping  = false;

  const canvas      = document.getElementById('waveCanvas');
  const ctx2d       = canvas.getContext('2d');
  const waveArea    = document.getElementById('waveArea');
  const idleViz     = document.getElementById('idleViz');
  const clipTag     = document.getElementById('clipTag');
  const meterFill   = document.getElementById('meterFill');
  const dbReadout   = document.getElementById('dbReadout');
  const statusDot   = document.getElementById('statusDot');
  const statusWord  = document.getElementById('statusWord');
  const deviceName  = document.getElementById('deviceName');
  const mainBtn     = document.getElementById('mainBtn');
  const statPeak    = document.getElementById('statPeak');
  const statDuration= document.getElementById('statDuration');
  const statRate    = document.getElementById('statRate');
  const statClips   = document.getElementById('statClips');


  function resizeCanvas() {
    canvas.width  = waveArea.clientWidth  * devicePixelRatio;
    canvas.height = waveArea.clientHeight * devicePixelRatio;
    canvas.style.width  = waveArea.clientWidth  + 'px';
    canvas.style.height = waveArea.clientHeight + 'px';
  }

  function drawWave(data) {
    const W   = canvas.width;
    const H   = canvas.height;
    const mid = H / 2;

    ctx2d.clearRect(0, 0, W, H);

    ctx2d.beginPath();
    ctx2d.strokeStyle = '#e8e8e8';
    ctx2d.lineWidth   = 0.5 * devicePixelRatio;
    ctx2d.moveTo(0, mid);
    ctx2d.lineTo(W, mid);
    ctx2d.stroke();

    ctx2d.beginPath();
    ctx2d.strokeStyle = '#0a0a0a';
    ctx2d.lineWidth   = 1.5 * devicePixelRatio;
    ctx2d.lineJoin    = 'round';
    const step = W / data.length;
    for (let i = 0; i < data.length; i++) {
      const y = ((data[i] - 128) / 128) * mid + mid;
      i === 0 ? ctx2d.moveTo(0, y) : ctx2d.lineTo(i * step, y);
    }
    ctx2d.stroke();
  }

  function computeRms(data) {
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      const n = (data[i] - 128) / 128;
      sum += n * n;
    }
    const rms = Math.sqrt(sum / data.length);
    return rms > 0 ? 20 * Math.log10(rms) : -Infinity;
  }

  function animate() {
    if (!analyser) return;

    const data = new Uint8Array(analyser.fftSize);
    analyser.getByteTimeDomainData(data);

    drawWave(data);

    const db  = computeRms(data);
    const pct = Math.max(0, Math.min(100, ((Math.max(db, -60) + 60) / 60) * 100));
    meterFill.style.width = pct + '%';

    if (db > -Infinity) {
      dbReadout.textContent = db.toFixed(1) + ' dBFS';
      if (db > peakDb) {
        peakDb = db;
        statPeak.textContent = db.toFixed(1);
      }
    }

    if (db > -1) {
      if (!clipping) {
        clipCount++;
        statClips.textContent = clipCount;
        clipping = true;
      }
      clipTag.style.opacity = '1';
      clearTimeout(clipTimeout);
      clipTimeout = setTimeout(() => {
        clipTag.style.opacity = '0';
        clipping = false;
      }, 250);
    }

    animFrame = requestAnimationFrame(animate);
  }

  async function startMic() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });

      const track = stream.getAudioTracks()[0];
      deviceName.textContent = track.label || 'Default microphone';
      deviceName.classList.remove('empty');

      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.65;
      audioCtx.createMediaStreamSource(stream).connect(analyser);

      const khz = audioCtx.sampleRate / 1000;
      statRate.textContent = khz % 1 === 0 ? khz.toFixed(0) : khz.toFixed(1);

      resizeCanvas();
      canvas.style.display = 'block';
      idleViz.style.display = 'none';

      statusDot.className    = 'status-dot live';
      statusWord.textContent = 'Live';
      mainBtn.className      = 'btn stop';
      mainBtn.textContent    = '\u00d7 Stop test';

      active    = true;
      peakDb    = -Infinity;
      clipCount = 0;
      clipping  = false;
      statPeak.textContent  = '--';
      statClips.textContent = '0';

      startTime = Date.now();
      durationInterval = setInterval(() => {
        statDuration.textContent = Math.floor((Date.now() - startTime) / 1000);
      }, 1000);

      animate();
    } catch (err) {
      statusDot.className    = 'status-dot err';
      statusWord.textContent = 'Error';
      deviceName.textContent = 'Permission denied';
      deviceName.classList.add('empty');
    }
  }

  function stopMic() {
    analyser = null;
    cancelAnimationFrame(animFrame);
    animFrame = null;

    clearInterval(durationInterval);
    durationInterval = null;

    clearTimeout(clipTimeout);
    clipTimeout = null;

    if (stream)   { stream.getTracks().forEach(t => t.stop()); stream = null; }
    if (audioCtx) { audioCtx.close(); audioCtx = null; }

    canvas.style.display    = 'none';
    idleViz.style.display   = 'flex';
    meterFill.style.width   = '0%';
    dbReadout.textContent   = '\u2014 dBFS';
    clipTag.style.opacity   = '0';

    statusDot.className    = 'status-dot';
    statusWord.textContent = 'Standby';
    deviceName.textContent = 'No mic active';
    deviceName.classList.add('empty');

    mainBtn.className   = 'btn';
    mainBtn.textContent = '\u2192 Start test';

    active = false;
  }

  mainBtn.addEventListener('click', () => active ? stopMic() : startMic());

  window.addEventListener('resize', () => { if (active) resizeCanvas(); });
