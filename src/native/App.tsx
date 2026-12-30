import React, { useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, StyleSheet, View, Text, Pressable } from 'react-native';
import { WebView } from '@amazon-devices/webview';
import { LOCAL_PAGE, isPageFailure, type LoadFailure } from './webview-errors';

const API_BASE = 'https://haititivi.net/api/android/';

export default function App() {
  const web = useRef<React.ElementRef<typeof WebView>>(null);
  const alive = useRef(true);
  const active = useRef(AppState.currentState == null || AppState.currentState === 'active');
  const requests = useRef(new Set<AbortController>());
  const pageLoaded = useRef(false);
  const generation = useRef(0);
  const [failed, setFailed] = useState(false);
  const [pageKey, setPageKey] = useState(0);

  function onLoadError(event: { nativeEvent: LoadFailure }) {
    const error = event.nativeEvent;
    const fatal = isPageFailure(error, pageLoaded.current);
    // Do not log channel URLs, device IDs or authorization tokens.
    console.warn('HaitiTV WebView load error', { code: error.code ?? error.statusCode, mainDocument: fatal });
    if (!fatal) return; // Stream/image failures belong to the player, not app startup.
    generation.current++;
    for (const request of requests.current) request.abort();
    requests.current.clear();
    setFailed(true);
  }

  function retryPage() {
    generation.current++;
    for (const request of requests.current) request.abort();
    requests.current.clear();
    pageLoaded.current = false;
    setPageKey(value => value + 1);
    setFailed(false);
  }

  function send(value: unknown) {
    if (!alive.current) return;
    const json = JSON.stringify(value).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    web.current?.injectJavaScript(`window.HaitiTV && window.HaitiTV.receive(${json}); true;`);
  }

  useEffect(() => {
    alive.current = true;
    const subscription = AppState.addEventListener('change', state => {
      active.current = state === 'active';
      send({ type: 'lifecycle', active: active.current });
    });
    return () => {
      alive.current = false;
      subscription.remove();
      for (const request of requests.current) request.abort();
      requests.current.clear();
    };
  }, []);

  async function onMessage(event: { nativeEvent: { data: string } }) {
    const origin = generation.current;
    let id: number | undefined;
    try {
      const raw = event.nativeEvent.data;
      if (raw.length > 2048) return;
      const message = JSON.parse(raw);
      if (message.type === 'exit') { BackHandler.exitApp(); return; }
      if (message.type === 'ready') { pageLoaded.current = true; send({ type: 'lifecycle', active: active.current }); return; }
      if (message.type !== 'request' || !Number.isSafeInteger(message.id) || message.id < 1) return;
      id = message.id;
      if (!/^[A-Z0-9]{6,64}$/.test(message.deviceId)) throw new Error('Invalid device ID.');
      if (!active.current) throw new Error('Return to the app and select the channel again.');
      if (requests.current.size >= 8) throw new Error('Please wait for the current request.');
      let endpoint: string;
      const query = `device_pin=${encodeURIComponent(message.deviceId)}&platform=fire_tv`;
      if (message.method === 'catalog') endpoint = `haiti-android.json?${query}`;
      else if (message.method === 'authorize' && typeof message.channelId === 'string' && message.channelId.length > 0 && message.channelId.length <= 200) {
        endpoint = `authorize-playback?${query}&channel_uid=${encodeURIComponent(message.channelId)}`;
      } else throw new Error('Invalid request.');
      const controller = new AbortController();
      requests.current.add(controller);
      const timer = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(API_BASE + endpoint, {
          method: message.method === 'catalog' ? 'GET' : 'POST',
          headers: { Accept: 'application/json' }, signal: controller.signal,
        });
        if (!response.ok) throw new Error('The service is unavailable. Please retry.');
        const payload = await response.json();
        if (origin === generation.current) send({ type: 'response', id, payload });
      } finally { clearTimeout(timer); requests.current.delete(controller); }
    } catch {
      if (id !== undefined && origin === generation.current) send({ type: 'response', id, error: 'Unable to connect. Check your connection and retry.' });
    }
  }

  return <View style={styles.root}>
    {failed ? <View style={styles.error}>
      <Text style={styles.text}>Haiti TV Channel could not open. Please retry.</Text>
      <Pressable hasTVPreferredFocus onPress={retryPage}>
        <Text style={styles.button}>Retry</Text>
      </Pressable>
    </View> : <WebView
      key={pageKey}
      ref={web}
      style={styles.root}
      source={{ uri: LOCAL_PAGE }}
      hasTVPreferredFocus={true}
      javaScriptEnabled={true}
      domStorageEnabled={true}
      allowSystemKeyEvents={true}
      allowJavaScriptInBackground={false}
      allowsDefaultMediaControl={true}
      mediaPlaybackRequiresUserAction={false}
      mixedContentMode="always"
      onMessage={onMessage}
      onShouldStartLoadWithRequest={request => request.url === LOCAL_PAGE}
      onCloseWindow={() => BackHandler.exitApp()}
      onError={onLoadError}
      onHttpError={onLoadError}
    />}
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#081425' },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { color: '#ffffff', fontSize: 28, margin: 24 },
  button: { color: '#ffffff', backgroundColor: '#365673', padding: 24, fontSize: 28 },
});
