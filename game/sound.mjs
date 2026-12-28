const levels = { meow1: .55, meow2: .56, meow3: .57, trill: .5, purr: .76,
  paw: .4, cup: .68, water: .64, music: .37, paws: .40 }

export function makeSound(clips) {
  const state = { sound: true, music: true, track: 'paws', paused: true }
  const buffers = new Map()
  const active = new Map()
  let context, meow = 0, musicOffset = 0, currentTrack

  async function decode(uri) {
    if (!uri.startsWith('data:')) {
      const response = await fetch(uri)
      if (!response.ok) throw Error('Audio unavailable')
      return context.decodeAudioData(await response.arrayBuffer())
    }
    const raw = atob(uri.slice(uri.indexOf(',') + 1))
    const bytes = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
    return context.decodeAudioData(bytes.buffer)
  }

  function stop(channel) {
    const voice = active.get(channel)
    active.delete(channel)
    if (!voice?.source) return
    const { source, gain, started } = voice
    const now = context.currentTime
    if (source.loop) musicOffset = (musicOffset + now - started) % source.buffer.duration
    const fade = source.loop ? .035 : .006
    gain.gain.setTargetAtTime(0, now, fade)
    source.stop(now + fade * 6)
  }

  async function start(name, channel) {
    if (!clips[name] || active.get(channel)?.name === name) return
    stop(channel)
    if (channel === 'music' && currentTrack !== name) {
      currentTrack = name
      musicOffset = 0
    }
    const voice = { name }
    active.set(channel, voice)
    const clear = () => {
      if (active.get(channel) === voice) active.delete(channel)
    }
    if (!buffers.has(name)) buffers.set(name, decode(clips[name]).catch(() => {
      buffers.delete(name)
      return null
    }))
    const buffer = await buffers.get(name)
    // Pausing or replacing a sound while its MP3 decodes cancels that request.
    if (!buffer || active.get(channel) !== voice) return clear()
    const source = context.createBufferSource()
    const gain = context.createGain()
    const started = context.currentTime
    Object.assign(voice, { source, gain, started })
    source.buffer = buffer
    source.loop = channel === 'music'
    source.onended = clear
    source.connect(gain).connect(context.destination)
    gain.gain.value = 0
    gain.gain.setTargetAtTime(levels[name], started, source.loop ? .1 : .002)
    source.start(started, source.loop ? musicOffset : 0)
  }

  function set(options) {
    Object.assign(state, options)
    if (!context) return
    if (state.paused || !state.sound) {
      for (const channel of active.keys()) stop(channel)
    } else if (state.music) start(state.track, 'music')
    else stop('music')
  }

  function unlock() {
    try {
      context ??= new (globalThis.AudioContext || globalThis.webkitAudioContext)()
      if (context.state !== 'running') context.resume().catch(() => {})
      set()
    } catch { /* Audio may be unavailable in the browser. */ }
  }

  function play(name) {
    if (!context || state.paused || !state.sound || name === 'music' || name === 'paws') return
    if (name === 'meow') name = 'meow' + (meow++ % 3 + 1)
    if (!Object.hasOwn(levels, name)) return
    const cat = name.startsWith('meow') || name === 'trill' || name === 'purr'
    start(name, cat ? 'cat' : name)
  }

  return { unlock, play, set }
}
