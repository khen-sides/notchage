const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('notch', {
  getState: () => ipcRenderer.invoke('get-state'),
  onState: (cb) => {
    const handler = (_e, state) => cb(state)
    ipcRenderer.on('state', handler)
    return () => ipcRenderer.removeListener('state', handler)
  },
  onDone: (cb) => {
    const handler = (_e, names) => cb(names)
    ipcRenderer.on('done', handler)
    return () => ipcRenderer.removeListener('done', handler)
  },
  onWaiting: (cb) => {
    const handler = (_e, names) => cb(names)
    ipcRenderer.on('waiting', handler)
    return () => ipcRenderer.removeListener('waiting', handler)
  },
  onAway: (cb) => {
    ipcRenderer.on('away', cb)
    return () => ipcRenderer.removeListener('away', cb)
  },
  onBack: (cb) => {
    ipcRenderer.on('back', cb)
    return () => ipcRenderer.removeListener('back', cb)
  },
  onFocusEnd: (cb) => {
    const handler = (_e, from) => cb(from)
    ipcRenderer.on('focus-end', handler)
    return () => ipcRenderer.removeListener('focus-end', handler)
  },
  onExpand: (cb) => {
    ipcRenderer.on('expand', cb)
    return () => ipcRenderer.removeListener('expand', cb)
  },
  onCollapse: (cb) => {
    ipcRenderer.on('collapse', cb)
    return () => ipcRenderer.removeListener('collapse', cb)
  },
  resumeSession: (id) => ipcRenderer.invoke('resume-session', id),
  forgetSession: (id) => ipcRenderer.invoke('forget-session', id),
  setSettings: (partial) => ipcRenderer.send('settings', partial),
  focus: (action, minutes) => ipcRenderer.send('focus', { action, minutes }),
  reportHeight: (height) => ipcRenderer.send('notch-height', height),
})
