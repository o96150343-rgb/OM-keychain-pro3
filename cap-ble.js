import { Capacitor } from '@capacitor/core';
import { BleClient } from '@capacitor-community/bluetooth-le';

if (Capacitor.isNativePlatform() && !navigator.bluetooth) {
  let inited = false;

  async function ensureInit() {
    if (!inited) {
      await BleClient.initialize();
      inited = true;
    }
    const on = await BleClient.isEnabled();
    if (!on) await BleClient.requestEnable();
  }

  function toDV(d) {
    if (d instanceof DataView) return d;
    if (ArrayBuffer.isView(d)) return new DataView(d.buffer, d.byteOffset, d.byteLength);
    if (d instanceof ArrayBuffer) return new DataView(d);
    return new DataView(new Uint8Array(d).buffer);
  }

  async function writeChunked(fn, data) {
    const dv = toDV(data);
    const u8 = new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength);
    for (let i = 0; i < u8.length; i += 20) {
      const part = u8.slice(i, i + 20);
      await fn(new DataView(part.buffer));
    }
  }

  const blePolyfill = {
    getAvailability: async () => true,
    requestDevice: async (opts = {}) => {
      await ensureInit();
      const req = {};
      if (opts.optionalServices && opts.optionalServices.length) {
        req.optionalServices = opts.optionalServices.map(s => String(s).toLowerCase());
      }
      if (opts.filters && opts.filters.length) {
        for (const f of opts.filters) {
          if (f.namePrefix && !req.namePrefix) req.namePrefix = f.namePrefix;
          if (f.name && !req.name) req.name = f.name;
        }
        if (!req.namePrefix && !req.name && opts.filters[0].services) {
          req.services = opts.filters[0].services.map(s => String(s).toLowerCase());
        }
      }
      const d = await BleClient.requestDevice(req);
      const devListeners = new Set();

      const fireDisc = () => {
        if (!gatt.connected) return;
        gatt.connected = false;
        const ev = { target: device };
        devListeners.forEach(fn => { try { fn(ev); } catch (e) {} });
        if (typeof device.ongattserverdisconnected === 'function') {
          try { device.ongattserverdisconnected(ev); } catch (e) {}
        }
      };

      const gatt = {
        connected: false,
        connect: async () => {
          await BleClient.connect(d.deviceId, () => fireDisc());
          gatt.connected = true;
          return gatt;
        },
        disconnect: () => {
          BleClient.disconnect(d.deviceId).catch(() => {});
          fireDisc();
        },
        getPrimaryService: async (svcUuid) => {
          const sId = String(svcUuid).toLowerCase();
          return {
            uuid: sId,
            getCharacteristic: async (charUuid) => {
              const cId = String(charUuid).toLowerCase();
              const cListeners = new Set();
              const ch = {
                uuid: cId,
                value: null,
                addEventListener: (t, fn) => { if (t === 'characteristicvaluechanged') cListeners.add(fn); },
                removeEventListener: (t, fn) => { if (t === 'characteristicvaluechanged') cListeners.delete(fn); },
                startNotifications: async () => {
                  await BleClient.startNotifications(d.deviceId, sId, cId, (dv) => {
                    ch.value = dv;
                    const ev = { target: ch, currentTarget: ch };
                    cListeners.forEach(fn => { try { fn(ev); } catch (e) {} });
                    if (typeof ch.oncharacteristicvaluechanged === 'function') {
                      try { ch.oncharacteristicvaluechanged(ev); } catch (e) {}
                    }
                  });
                  return ch;
                },
                stopNotifications: async () => {
                  await BleClient.stopNotifications(d.deviceId, sId, cId);
                  return ch;
                },
                writeValueWithoutResponse: async (data) => {
                  await writeChunked(async (chunk) => {
                    try {
                      await BleClient.writeWithoutResponse(d.deviceId, sId, cId, chunk);
                    } catch (e) {
                      await BleClient.write(d.deviceId, sId, cId, chunk);
                    }
                  }, data);
                },
                writeValueWithResponse: async (data) => {
                  await writeChunked(chunk => BleClient.write(d.deviceId, sId, cId, chunk), data);
                },
                writeValue: async (data) => {
                  await writeChunked(chunk => BleClient.write(d.deviceId, sId, cId, chunk), data);
                },
                readValue: async () => {
                  const dv = await BleClient.read(d.deviceId, sId, cId);
                  ch.value = dv;
                  return dv;
                }
              };
              return ch;
            }
          };
        }
      };

      const device = {
        id: d.deviceId,
        name: d.name || 'BBC micro:bit',
        gatt,
        addEventListener: (t, fn) => { if (t === 'gattserverdisconnected') devListeners.add(fn); },
        removeEventListener: (t, fn) => { if (t === 'gattserverdisconnected') devListeners.delete(fn); }
      };
      gatt.device = device;
      return device;
    }
  };

  Object.defineProperty(navigator, 'bluetooth', {
    value: blePolyfill,
    configurable: true,
    writable: true
  });
}
