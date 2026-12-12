    const FAN_LINES = {
      day: '本姑娘出马，怎么可能会输嘛！',
      night: '我是你如影随形的长夜......',
    };
    const FAN_MODES = [['auto', '随时间'], ['day', '三月七'], ['night', '长夜月']];
    const FAN_BACKGROUNDS = { day: 'March 7.jpg', night: 'evernight.jpg' };

    function fanPhase(mode = store.value.themeMode) {
      if (mode === 'day' || mode === 'night') return mode;
      const hour = new Date().getHours();
      return hour >= 6 && hour < 19 ? 'day' : 'night';
    }

    function fanHeadline(value) {
      return value.hero?.[fanHeadlineKey(value)] || FAN_LINES[fanPhase(value.themeMode)];
    }

    function fanBackground(value) {
      const backgrounds = value.backgrounds ?? [];
      const selected = backgrounds.find((item) => item.name === value.background.current);
      const presetName = FAN_BACKGROUNDS[fanPhase(value.themeMode)];
      return selected ?? backgrounds.find((item) => item.origin === 'package' && item.name === presetName);
    }

    function fanHeadlineKey(value) {
      return fanPhase(value.themeMode) === 'night' ? 'nightHeadline' : 'headline';
    }

    async function migrateFanPreferences(value) {
      if (value.rev !== 1) return;
      try {
        const key = 'dsh-theme-march7:appearance';
        const previous = JSON.parse(localStorage.getItem(key) || 'null');
        if (!previous || !FAN_MODES.some(([mode]) => mode === previous.mode)) return;
        const result = await save({ themeMode: previous.mode, decoration: { petals: previous.motion !== false } });
        if (result?.ok) localStorage.removeItem(key);
      } catch {
        // Legacy browser storage may be unavailable. Host settings still load.
      }
    }

    function fanScene() {
      const scene = document.createElement('div');
      scene.className = 'm7-scene';
      for (const phase of ['day', 'night']) {
        const variant = document.createElement('div');
        variant.className = 'm7-scene-layer m7-scene-layer--' + phase;
        const prism = document.createElement('div');
        prism.className = 'm7-prism';
        variant.append(prism);
        scene.append(variant);
      }
      return scene;
    }

    function watchFanPhase() {
      let timer;
      function sync() {
        clearTimeout(timer);
        const state = store.value;
        if (state.enabled !== false && document.body.getAttribute(BODY_ATTR) !== fanPhase(state.themeMode)) {
          applyToDom(state);
          store.set({});
        }
        if (!document.hidden) timer = setTimeout(sync, 60000 - Date.now() % 60000 + 25);
      }
      document.addEventListener('visibilitychange', sync);
      window.addEventListener('focus', sync);
      sync();
      return () => {
        clearTimeout(timer);
        document.removeEventListener('visibilitychange', sync);
        window.removeEventListener('focus', sync);
      };
    }

    function FanModeRow({ mode, ready, commit }) {
      return h('div', { className: 'm7kit-card m7-modes' }, [
        h('div', { key: 'label', className: 'm7kit-label' }, '昼夜切换'),
        h('div', { key: 'choices', className: 'm7-mode-control', role: 'group', 'aria-label': '昼夜切换' },
          FAN_MODES.map(([key, label]) => h('button', {
            key, type: 'button', className: 'm7kit-btn',
            disabled: !ready,
            'aria-pressed': mode === key,
            onClick: () => commit({ themeMode: key }),
          }, label))),
        h('small', { key: 'schedule', className: 'm7kit-hint' }, '本地时间 06:00 入昼 · 19:00 入夜'),
      ]);
    }

    function Jelly({ variant, size }) {
      return h('span', { className: 'm7-jelly m7-jelly--' + variant, 'aria-hidden': 'true',
        style: size ? { width: size + 'px', height: size + 'px' } : undefined }, [
        h('i', { key: 'mantle', className: 'm7-jelly-mantle' }),
        h('i', { key: 'ribbons', className: 'm7-jelly-ribbons' }),
      ]);
    }

    function BrandMark({ size } = {}) {
      return h(Jelly, { variant: 'brand', size });
    }

    function HeroCrown() {
      return h(Jelly, { variant: 'hero' });
    }

    function FanOrnament() {
      const view = useStoreValue();
      const night = fanPhase(view.themeMode) === 'night';
      return h('div', { className: 'm7kit-ornament', 'aria-hidden': 'true' }, [
        h('div', { key: 'side', className: 'm7kit-side-figure' }),
        h('div', { key: 'shade', className: 'm7kit-side-shade' }),
        h('div', { key: 'frame', className: 'm7kit-frame' }, [0, 1, 2, 3].map(frameCorner)),
        h('div', { key: 'seal', className: 'm7kit-seal m7-calligraphy' }, [
          h(Jelly, { key: 'mark', variant: 'seal' }),
          h('span', { key: 'zh', className: 'm7-calligraphy-zh' }, night ? '三月七' : '长夜月'),
          view.decoration.sealLatin
            ? h('span', { key: 'en', className: 'm7-calligraphy-en' }, night ? 'MARCH 7TH' : 'EVERNIGHT')
            : null,
        ]),
      ]);
    }
