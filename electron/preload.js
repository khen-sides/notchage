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
  onExpand: (cb) => {
    ipcRenderer.on('expand', cb)
    return () => ipcRenderer.removeListener('expand', cb)
  },
  onCollapse: (cb) => {
    ipcRenderer.on('collapse', cb)
    return () => ipcRenderer.removeListener('collapse', cb)
  },
  setSettings: (partial) => ipcRenderer.send('settings', partial),
  reportHeight: (height) => ipcRenderer.send('notch-height', height),
})
