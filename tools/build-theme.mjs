import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const base = resolve(process.argv[2] ?? path('../../theresa'));
const read = (name) => readFile(path(name), 'utf8');
const [coreClient, coreHost, adapter, palette, finishing] = await Promise.all([
  readFile(resolve(base, 'packages/theme-theresa/lib/client.js'), 'utf8'),
  readFile(resolve(base, 'packages/theme-theresa/lib/index.js'), 'utf8'),
  read('../src/fan-adapter.js'),
  read('../src/palette-scene.css'),
  read('../src/finishing.css'),
]);

function replace(source, point, text) {
  const at = source.indexOf(point);
  if (at === -1) throw new Error('Theme base changed at: ' + point);
  return source.slice(0, at) + text + source.slice(at + point.length);
}

function replaceBlock(source, start, end, insert) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + 1);
  if (from === -1 || to === -1) throw new Error('Theme block missing: ' + start);
  return source.slice(0, from) + insert + source.slice(to);
}

function nameSpace(source) {
  return source.replaceAll('\r\n', '\n')
    .replaceAll('theresa', 'march7')
    .replaceAll('tre-', 'm7kit-')
    .replaceAll('[data-ds-dark-theme]', '[data-dsh-march7="night"]')
    .replaceAll('Theresa Script', 'March Script')
    .replaceAll('特蕾西娅 · 主题', '三月七 · 长夜月')
    .replaceAll('特蕾西娅', '三月七 · 长夜月')
    .replaceAll('黑冠', '水母徽记');
}

let client = nameSpace(coreClient);
const cssEnd = '\n' + String.fromCharCode(96) + ';';
client = replace(client, cssEnd, '\n' + palette + '\n' + finishing + cssEnd);
client = replaceBlock(client, '@font-face{', 'body[data-dsh-march7][data-m7kit-headline=', '');
client = replaceBlock(client, '    function crown(width)', '    function useStoreValue()', '');
client = replaceBlock(client, '    const CROWN = {', '    const PETAL =', '');
client = replaceBlock(client, '    function Ornament()', '    function Toggle(', adapter + '\n');
client = replace(client, "order: -90 }, Ornament)", "order: -90 }, FanOrnament)");
// Separate slot priorities also support profiles with an older Theresa build installed.
client = replace(client, "const MARK_PRIORITY = -2;", "const MARK_PRIORITY = -3;");
client = replace(client, "el.append(first, second, veil, read, petals);", "el.append(fanScene(), first, second, veil, read, petals);");
client = replace(client, "span.className = 'm7kit-petal';", [
  "span.className = 'm7kit-petal m7-star';",
  "        span.style.setProperty('--m7-star-time', (16 + (host.childElementCount * 5) % 13) + 's');",
].join('\n'));
client = replace(client, "body.setAttribute(BODY_ATTR, '');", "body.setAttribute(BODY_ATTR, fanPhase(value.themeMode));");
client = replace(client, "      body.setAttribute(BG_ATTR, value.background.current ? 'on' : 'off');", "      const item = fanBackground(value);\n      body.setAttribute(BG_ATTR, item ? 'on' : 'off');");
client = replace(client, "      const item = (value.backgrounds ?? []).find((entry) => entry.name === value.background.current);\n", "");
client = replace(client, "const activeBackground = backgrounds.find((item) => item.name === value.background.current);", "const activeBackground = fanBackground(value);");
client = replace(client, "item.name === value.background.current ? '1' : '0'", "item.name === activeBackground?.name ? '1' : '0'");
client = replace(client, "          h('div', { key: 'upload', className: 'm7kit-actions' }, [", [
  "          h('div', { key: 'upload', className: 'm7kit-actions' }, [",
  "            h('button', { key: 'preset', type: 'button', className: 'm7kit-btn',",
  "              'aria-pressed': value.background.current === '',",
  "              disabled: !value.ready,",
  "              onClick: () => commit({ background: { current: '' } }),",
  "            }, '使用昼夜预设'),",
].join('\n'));
client = replace(client, "                  commit({\n                    background: {\n                      dim: { light: 0.12, dark: 0.18 },", "                  commit({\n                    background: {\n                      current: '',\n                      dim: { light: 0.12, dark: 0.18 },");
client = replace(client, "JSON.stringify(value.hero?.headline ?? '')", "JSON.stringify(fanHeadline(value))");
client = replace(client, 'const stopMainWatch = watchMainReturn(el);', 'const stopMainWatch = watchMainReturn(el);\n        const stopPhaseWatch = watchFanPhase();');
client = replace(client, '          stopMainWatch();', '          stopPhaseWatch();\n          stopMainWatch();');
client = replace(client, "        cards[0],", "        cards[0],\n        h(FanModeRow, { key: 'mode', mode: value.themeMode, ready: value.ready, commit }),");
client = replace(client, "activeBackground?.name || '跟随系统明暗 · 渐变底色'", "activeBackground?.name || (fanPhase(value.themeMode) === 'day' ? '三月七 · 粉白与天青' : '长夜月 · 暗红与冷青')");
client = replace(client, "'竖排「三月七 · 长夜月」+ 细金线边框，窄于 900px 自动收起。'", "'白天显示长夜月，夜晚显示三月七。窄于 900px 时收起。'");
client = replace(client, "'中文签名下面再加一行 Theresa；关掉则只留中文。'", "'在中文签名下显示角色的英文落款。'");
client = replace(client, "        rev: 0,", "        rev: 0,\n        themeMode: 'auto',");
client = replace(client, '        rev: current.rev,', '        rev: current.rev,\n        themeMode: patch.themeMode ?? current.themeMode,');
client = replace(client, 'const { enabled, background, decoration, opening, hero, figure } = settings;', 'const { enabled, themeMode, background, decoration, opening, hero, figure } = settings;');
client = replace(client, 'const config = { enabled, background,', 'const config = { enabled, themeMode, background,');
client = replace(client, '                    opening: { enabled:', "                    themeMode: 'auto',\n                    opening: { enabled:");
client = replace(client, "const DEFAULT_HEADLINE = '去找到你自己吧……';", "const DEFAULT_HEADLINE = '本姑娘出马，怎么可能会输嘛！';");
client = client.replaceAll('hero: { replace: true, headline: DEFAULT_HEADLINE }', "hero: { replace: true, headline: DEFAULT_HEADLINE, nightHeadline: '我是你如影随形的长夜......' }");
client = replace(client, 'value: value.hero.headline,', 'value: value.hero[fanHeadlineKey(value)] ?? FAN_LINES[fanPhase(value.themeMode)],');
client = replace(client, "placeholder: '去找到你自己吧……',", 'placeholder: FAN_LINES[fanPhase(value.themeMode)],');
client = replace(client, '...store.value.hero, headline }', '...store.value.hero, [fanHeadlineKey(value)]: headline }');
client = replace(client, 'commit({ hero: { headline: event.target.value } })', 'commit({ hero: { [fanHeadlineKey(value)]: event.target.value } })');
client = replace(client, '...store.value.hero, headline: DEFAULT_HEADLINE }', '...store.value.hero, [fanHeadlineKey(value)]: FAN_LINES[fanPhase(value.themeMode)] }');
client = replace(client, 'commit({ hero: { headline: DEFAULT_HEADLINE } })', 'commit({ hero: { [fanHeadlineKey(value)]: FAN_LINES[fanPhase(value.themeMode)] } })');
client = replace(client, '${DEFAULT_HEADLINE}`),', '${FAN_LINES[fanPhase(value.themeMode)]}`),');
client = replace(client, '        project(result.value);\n        // 开屏', '        project(result.value);\n        if (options?.silent !== true) void migrateFanPreferences(result.value);\n        // 开屏');
client = client.replaceAll('sound: false', 'sound: true');
client = replace(client, "'默认静音。打开后每次启动会尝试带声播放；浏览器若拦截，画面右下角会出现「开启声音」，点一下即可。'", "'默认有声。若浏览器拦截自动播放声音，可点画面左下角的「开启声音」。'");
client = replaceBlock(client, '          button.innerHTML =', "          button.addEventListener('click',", "          button.textContent = '开启声音';\n");

let host = nameSpace(coreHost);
host = replace(host, "    rev: 1,", "    rev: 1,\n    themeMode: 'auto',");
host = replace(host, '    enabled: bool(raw.enabled, base.enabled),', "    enabled: bool(raw.enabled, base.enabled),\n    themeMode: ['auto', 'day', 'night'].includes(raw.themeMode) ? raw.themeMode : prior.themeMode,");
host = replace(host, '    enabled: state.enabled,', '    enabled: state.enabled,\n    themeMode: state.themeMode,');
host = replace(host, [
  "  if (state.background.current === '' || !items.some((i) => i.name === state.background.current)) {",
  "    state.background.current = items.length > 0 ? items[0].name : ''",
  "  }",
].join('\n'), [
  "  // An empty selection follows the client's day/night preset.",
  "  if (state.background.current && !items.some((item) => item.name === state.background.current)) {",
  "    state.background.current = ''",
  "  }",
].join('\n'));
host = replace(host, "headline: '去找到你自己吧……'", "headline: '本姑娘出马，怎么可能会输嘛！', nightHeadline: '我是你如影随形的长夜......'");
host = replace(host, '      headline: sanitizeHeadline(raw.hero?.headline, prior.hero.headline),', '      headline: sanitizeHeadline(raw.hero?.headline, prior.hero.headline),\n      nightHeadline: sanitizeHeadline(raw.hero?.nightHeadline, prior.hero.nightHeadline),');
host = host.replaceAll('sound: false', 'sound: true');

await Promise.all([
  writeFile(path('../lib/client.js'), client),
  writeFile(path('../lib/index.js'), host),
]);
