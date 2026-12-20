#!/usr/bin/env python3
"""从项目目录构建可离线使用的鹈鹕飞骑。只依赖 Python 标准库。"""
import argparse
import base64
import json
import re
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'src'
ASSETS = ROOT / 'assets'
CONFIG = ROOT / 'config'
MODULES = (
    'render/scene', 'render/rider', 'render/coast', 'render/track', 'render/cockpit',
    'combat/targets', 'roguelike/build', 'game/state', 'game/flow58', 'game/tide', 'game/impact', 'game/jump', 'combat/power', 'combat/legend', 'bay/profile', 'render/models', 'game/events',
    'combat/boss', 'render/camera', 'combat/impact57', 'combat/weapons', 'render/effects',
    'roguelike/combat', 'roguelike/awaken', 'render/skills', 'render/garage', 'ui/controls', 'combat/audio', 'ui/hud', 'ui/selection',
    'expedition/pact-run', 'expedition/journey', 'expedition/choice', 'expedition/review', 'roguelike/relics',
    'maps/scenery', 'render/islands57', 'maps/hazards', 'monsters/bestiary', 'bosses/storm', 'bosses/titans',
    'combat/encounters', 'game/pacts', 'game/contracts', 'bay/honors', 'bay/hall', 'bay/base', 'online/game',
    'expedition/checkpoint', 'ui/harbor', 'ui/port57', 'combat/pressure58', 'expedition/rush58', 'ui/arsenal58', 'expedition/tiers59', 'roguelike/styles59', 'bay/beacons59',
    'combat/counter59', 'ui/replay59', 'game/loop',
)


def read(path):
    return path.read_text(encoding='utf-8')


def load_rules():
    data = {key: json.loads(read(CONFIG / (key + '.json')))
            for key in ('progression', 'skills', 'evolutions', 'bay', 'encounters', 'expedition',
                        'monsters', 'bosses', 'events', 'relics', 'power', 'awaken', 'pacts', 'counter59', 'styles59')}
    data['maps'] = [json.loads(read(p)) for p in sorted((CONFIG / 'maps').glob('*.json'))]
    return data


def check_rules(data):
    """按需检查配方引用、技能槽数、起手池和显示文本。不会启动浏览器。"""
    skills, evolution = data['skills'], data['evolutions']
    rules = data['progression']
    build, offers = rules['build'], rules['offers']
    ids = {s['id'] for s in skills['skills']}
    masteries = {s['id'] for s in skills['masteries']}
    if len(ids | masteries) != len(skills['skills']) + len(skills['masteries']):
        raise ValueError('技能标识重复')
    if offers['choices'] != 3 or offers['choose'] != 1 or len(masteries) < 3:
        raise ValueError('当前界面需要三个选项并选择一个，至少需要三种精通')
    if not 2 <= build['slots'] <= len(ids) or build['maxEvolutions'] * 2 > build['slots']:
        raise ValueError('技能槽数量与配方数量不兼容')
    if not 1 <= build['levelForEachIngredient'] <= build['maxLevel']:
        raise ValueError('材料等级越界')
    stats = rules['stats']
    if stats['roadSecondsPerBoss'] != stats['stageSeconds'] * 3:
        raise ValueError('首领前应包含三段赛道')
    for cats in rules['draw']['opening']:
        if not any(s['category'] in cats for s in skills['skills']):
            raise ValueError('缺少起手候选 ' + str(cats))
    for s in skills['skills']:
        if len(s['values']) != build['maxLevel']:
            raise ValueError(s['id'] + ' 缺少等级数值')
    seen = set()
    for r in evolution:
        pair = frozenset(r['requires'])
        if len(pair) != 2 or not pair <= ids or pair in seen:
            raise ValueError(r['id'] + ' 的配方材料无效')
        seen.add(pair)
    for s in skills['skills'] + evolution:
        for key in re.findall(r'\{(\w+)\}', s['effect']):
            if key != 'x' and key not in s['params']:
                raise ValueError(s['id'] + ' 缺少卡面参数 ' + key)


def league_bundle(data):
    """游戏、官网和排行榜共用一份骑手模型、排行规则与联网界面。"""
    online = SOURCE / 'online'
    cfg = json.loads(read(CONFIG / 'leaderboard.json'))
    cfg['bossNames'] = [b['name'] for b in data['bosses']]
    cfg['moves59'] = [row['name'] for row in data['counter59']['moves']]
    cfg['styles59'] = {key: row['name'] for key, row in data['styles59']['styles'].items()}
    cfg['catalog'] = data['bay']['shop']
    cfg['skills'] = {s['id']: s['name'] for s in data['skills']['skills']}
    cfg['evolutions'] = {s['id']: s['name'] for s in data['evolutions']}
    scene = read(SOURCE / 'render/scene.js')
    garage = read(SOURCE / 'render/garage.js')
    model = '\n'.join((
        scene[scene.index('function group('):scene.index('function illuminate(')],
        scene[scene.index('const ink='):],
        read(SOURCE / 'render/rider.js'),
        garage[garage.index('const garageKits='):garage.index('function garagePreview(')]
    ))
    podium = read(online / 'podium.js').replace('/*__PR_PODIUM_MODEL__*/', model)
    payload = json.dumps(cfg, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    return '\n;\n'.join((read(ASSETS / 'qrcode.js'), 'window.PRLeagueConfig=' + payload,
                         read(online / 'api.js'), podium, read(online / 'board.js')))


def web_resources(league, rules):
    # 官网航线手册与游戏使用同一份地图顺序、敌人名录和首领提示。
    atlas = []
    for m in rules['maps']:
        island = m['id']
        atlas.append({**m, 'boss': rules['bosses'][island], 'pact': rules['pacts']['islands'][island],
                      'foes': [v['name'] for v in rules['monsters'] if v['map'] == island],
                      'events': [v['name'] for v in rules['events'][island]]})
    folder = ROOT / 'docs' / '_data'
    folder.mkdir(exist_ok=True)
    (folder / 'islands.json').write_text(json.dumps(atlas, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    # 机库手册从实装数值展开，不在官网另存一套升级和搭配规则。
    names = {s['id']: s['name'] for s in rules['skills']['skills']}
    skills = []
    for skill in rules['skills']['skills']:
        pairs = []
        for pair in rules['evolutions']:
            if skill['id'] in pair['requires']:
                mate = next(x for x in pair['requires'] if x != skill['id'])
                pairs.append(names[mate] + ' → ' + pair['name'])
        levels = [skill['effect'].format_map({**skill.get('params', {}), 'x': v}) for v in skill['values']]
        skills.append(dict(name=skill['name'], category=skill['category'], levels=levels, pairs=pairs))
    manual = dict(weapons=rules['power']['weapons'], skills=skills)
    (folder / 'arsenal.json').write_text(json.dumps(manual, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    media = ROOT / 'docs' / 'media'
    media.mkdir(exist_ok=True, parents=True)
    engine = read(ASSETS / 'three.r160.min.js')
    (media / 'league.js').write_text(engine + '\n;\n' + league, encoding='utf-8')
    (media / 'league.css').write_text(read(SOURCE / 'online/board.css'), encoding='utf-8')
    (media / 'licenses.txt').write_text(read(ASSETS / 'licenses.txt'), encoding='utf-8')


def assemble(data, league):
    font = base64.b64encode((ASSETS / 'lilita-one.woff2').read_bytes()).decode('ascii')
    css = read(SOURCE / 'ui/base.css').replace('{{FONT}}', font) + '\n' + read(SOURCE / 'ui/draft.css') + '\n' + read(SOURCE / 'bay/base.css')
    css += '\n' + read(SOURCE / 'online/board.css') + '\n' + read(SOURCE / 'online/game.css')
    css += '\n' + read(SOURCE / 'ui/contracts.css') + '\n' + read(SOURCE / 'bosses/storm.css')
    for part in ('ui/pacts', 'ui/legend', 'bay/honors', 'ui/pact-run', 'ui/replay59', 'ui/styles59'):
        css += '\n' + read(SOURCE / (part + '.css'))
    css += '\n' + read(SOURCE / 'expedition/choice.css') + '\n' + read(SOURCE / 'bay/hall.css')
    css += '\n' + read(SOURCE / 'ui/hud57.css') + '\n' + read(SOURCE / 'ui/port57.css') + '\n' + read(SOURCE / 'ui/surge58.css')
    css += '\n' + read(SOURCE / 'ui/counter59.css') + '\n' + read(SOURCE / 'ui/recovery591.css')
    js = '\n\n'.join('// --- ' + part + '.js ---\n' + read(SOURCE / (part + '.js'))
                     for part in MODULES)
    chunks = {
        'STYLE': css, 'ICONS': read(ASSETS / 'icons.svg'),
        'BOOT': read(SOURCE / 'ui/recovery591.js'),
        'HARBOR': base64.b64encode((ROOT / 'docs/media/hero.jpg').read_bytes()).decode('ascii'),
        'BAY': read(SOURCE / 'bay/base.html'), 'CARDS': read(SOURCE / 'ui/draft.html'), 'NOTES': read(ASSETS / 'licenses.txt'),
        'ENGINE': read(ASSETS / 'three.r160.min.js'), 'LEAGUE': league,
        'CONFIG': json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c'),
        'CODE': js,
    }
    return re.sub(r'\{\{([A-Z]+)\}\}', lambda m: chunks[m[1]], read(SOURCE / 'index.html'))


def main():
    parser = argparse.ArgumentParser(description='打包鹈鹕飞骑 V5.9.1，保留已生成的版本')
    parser.add_argument('--check-config', action='store_true', help='只核对配置引用并退出')
    parser.add_argument('--web', action='store_true', help='核对配置并更新网站的单文件游戏')
    parser.add_argument('--publish-files', action='store_true', help='同时更新网站游戏和排行榜资源')
    parser.add_argument('--name', default=datetime.now().strftime('%y%m%d') + '-鹈鹕飞骑-逆潮反击-V5.9.1.html')
    args = parser.parse_args()
    rules = load_rules()
    if args.check_config or args.web:
        check_rules(rules)
        print('配置引用检查完成')
    if args.check_config:
        return
    league = league_bundle(rules)
    if args.web:
        web_resources(league, rules)
        output = ROOT / 'docs' / 'play' / 'index.html'
        output.parent.mkdir(exist_ok=True, parents=True)
        output.write_text(assemble(rules, league), encoding='utf-8')
        print(output)
        return
    if Path(args.name).name != args.name or not args.name.endswith('.html'):
        parser.error('--name 仅接受 HTML 文件名')
    html = assemble(rules, league)
    folder = ROOT / 'releases' / 'V5.9.1'
    folder.mkdir(exist_ok=True, parents=True)
    output = folder / args.name
    with output.open('x', encoding='utf-8') as stream:
        stream.write(html)
    if args.publish_files:
        web_resources(league, rules)
        (ROOT / 'docs' / 'play' / 'index.html').write_text(html, encoding='utf-8')
    print(output)


if __name__ == '__main__':
    main()
